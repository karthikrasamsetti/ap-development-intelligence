# Free Hosting & Security Guide ($0 / Month)

APDI is structured so you can deploy publicly for **$0/month** in two clean tiers, with built-in **rate limiting**, **multi-tier caching**, **CSP/HSTS security headers**, and the **`/admin` Command Center**.

---

## Option 1 — Zero-Cost Frontend + Next APIs Stack (Recommended Start)

Runs 100% of public hubs (`/`, `/districts`, `/constituencies`, `/uae`, `/projects`, `/ap-map`, `/encyclopedia`, `/tourism`, `/weather`, `/water-grid`, `/analytics`, `/ai-agents`, `/ai-lab`, `/admin`) with **zero database maintenance**.

### Services (All Free Tiers)
1. **Hosting**: **Vercel Hobby** (`$0/mo`, automatic HTTPS, Root Directory: `frontend`)
2. **Distributed Rate Limit & Cache**: **Upstash Redis Free** (`$0/mo`, `10,000` commands/day via HTTP REST)

### Environment Variables (Set in Vercel Project Settings)
```sh
APDI_ADMIN_TOKEN=<64-char hex from: openssl rand -hex 32>
NEXT_PUBLIC_SITE_URL=https://<your-vercel-domain>

# Upstash Redis Free (persists rate-limits, cache, AI access requests & passkeys across serverless functions)
UPSTASH_REDIS_REST_URL=https://<your-upstash-endpoint>.upstash.io
UPSTASH_REDIS_REST_TOKEN=<your-upstash-token>

# Optional OpenAI key (if omitted, APDI runs in $0 grounded multi-agent mode)
OPENAI_API_KEY=
```

### Locking Down AI Requests Before Sharing Publicly
1. Visit `https://<your-domain>/admin` and sign in with `APDI_ADMIN_TOKEN`.
2. Choose **Who Can Access AI Features?**:
   - **Public (Rate-Limited)**: Default (`12 req/min/IP`, `40/day/IP`, 6h prompt cache).
   - **Approval / Passkey Required**: Visitors see a **Request AI Access** form; requests queue in `/admin` where you approve & generate a Passkey (`APDI-AI-...`).
   - **Admin Session Only** or **Paused**: Instant global kill-switch.
3. Set **AI Engine** to **Grounded Knowledge Only ($0 OpenAI Spend)** whenever you want zero LLM billing risk.

---

## Option 2 — Full-Stack Free Tier (FastAPI + PostgreSQL + Next.js)

Add this when you also want the **8 AM daily worker**, **editorial database queues**, and **Python LangGraph SSE backend**:

1. **PostgreSQL (`$0/mo`)**: **Neon Free (`0.5 GB`)** or **Supabase Free (`500 MB`)** — copy the PostgreSQL connection string.
2. **Backend API (`$0/mo`, 1-Click Render Blueprint)**:
   - On [render.com](https://render.com), choose **New → Blueprint** and select `karthikrasamsetti/ap-development-intelligence` (`main` branch).
   - Render detects [`render.yaml`](../render.yaml) automatically (`backend/Dockerfile`, `/health`, auto Alembic migration `APDI_AUTO_MIGRATE=1`, CORS configured for `https://ap-development-intelligence.vercel.app`).
   - Paste `DATABASE_URL` (from Neon/Supabase) and `APDI_ADMIN_TOKEN` (matching Vercel), plus optional `OPENAI_API_KEY`.
3. **Connect Vercel Frontend**: Add `APDI_API_URL=https://<your-render-service>.onrender.com` in Vercel → **Settings → Environment Variables**, then redeploy once.

---

## Built-In Security & Performance Controls

| Layer | Where | What It Enforces |
| --- | --- | --- |
| HTTP Security Headers | `frontend/next.config.ts` | CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| Rate Limiting (Next.js) | `frontend/lib/rateLimit.ts` | Per-IP sliding window across AI (`429 Retry-After`), telemetry APIs, and admin login lockout |
| Rate Limiting (FastAPI) | `backend/app/rate_limit.py` | IP rate limits across `/api/v1/public/*`, `/ai-*`, and `/api/v1/admin/*` |
| Multi-Tier Caching | `frontend/lib/cacheStore.ts` | 6h AI prompt cache + 10–30 min telemetry/photo cache + `s-maxage` edge headers |
| Admin Authentication | `frontend/lib/adminAuth.ts` | Constant-time `crypto.timingSafeEqual` check + HMAC `HttpOnly; SameSite=Lax` cookie |
| Global Kill-Switch & Keys | `frontend/app/admin/page.tsx` | Live AI access policy, passkey approval queue, daily OpenAI cap & cache flush |
