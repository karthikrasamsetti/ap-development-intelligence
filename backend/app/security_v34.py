"""Additive HTTP hardening for APDI. Not a substitute for authentication/RBAC."""
import re
import uuid
from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware

SAFE_REQUEST_ID = re.compile(r"^[a-zA-Z0-9._-]{1,80}$")

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        supplied = request.headers.get("x-request-id", "")
        request_id = supplied if SAFE_REQUEST_ID.fullmatch(supplied) else uuid.uuid4().hex
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Cache-Control"] = "no-store" if (
            request.url.path.startswith("/api/v1/admin/")
        ) else response.headers.get("Cache-Control", "no-store")
        return response

def install_security(app: FastAPI):
    app.add_middleware(SecurityHeadersMiddleware)
