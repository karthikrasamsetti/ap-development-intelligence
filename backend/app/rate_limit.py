"""Lightweight in-process sliding-window rate limiter middleware for FastAPI."""
import hashlib
import os
import time
from collections import defaultdict, deque
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


def _client_key(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for", "")
    ip = xff.split(",")[0].strip() if xff else (request.client.host if request.client else "unknown")
    return hashlib.sha256(f"apdi-api:{ip}".encode()).hexdigest()[:16]


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: FastAPI):
        super().__init__(app)
        self.public_rpm = max(10, int(os.getenv("APDI_PUBLIC_RPM", "90")))
        self.ai_rpm = max(3, int(os.getenv("APDI_AI_RPM", "15")))
        self.admin_rpm = max(20, int(os.getenv("APDI_ADMIN_RPM", "120")))
        self.buckets: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        path = request.url.path
        if path in ("/health", "/health/db"):
            return await call_next(request)

        if "/ai-agents" in path or "/ask-" in path or "/ai-" in path or "/llm" in path:
            scope = "ai"
            limit = self.ai_rpm
        elif path.startswith("/api/v1/admin"):
            scope = "admin"
            limit = self.admin_rpm
        else:
            scope = "public"
            limit = self.public_rpm

        key = f"{scope}:{_client_key(request)}"
        now = time.monotonic()
        window_start = now - 60.0
        q = self.buckets[key]
        while q and q[0] <= window_start:
            q.popleft()

        if len(q) >= limit:
            retry_after = max(1, int(60 - (now - q[0])))
            return JSONResponse(
                status_code=429,
                content={"detail": f"Rate limit exceeded for {scope} API. Retry in {retry_after}s."},
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(limit),
                    "X-RateLimit-Remaining": "0",
                },
            )

        q.append(now)
        remaining = max(0, limit - len(q))
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response


def install_rate_limit(app: FastAPI):
    app.add_middleware(RateLimitMiddleware)
