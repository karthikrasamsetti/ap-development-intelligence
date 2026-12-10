APDI v25 hotfix: replace malformed regex in frontend/app/api/briefings/route.ts. Copy this file into the project, then run npm run build from frontend. No backend or DB changes.

## Live Intelligence and the daily pipeline

The homepage, district picker, and GeoJSON map read live PostgreSQL data through
FastAPI and the Next.js `/api/live-intelligence` proxy. The existing
`/api/apdi-overview` route still supplies AP Pulse.

For a personal instance, start the API with draft previews enabled and run the
frontend locally. The preview setting also applies to the existing draft feed.
Leave it unset on a shared or public instance. Keep database credentials, the
OpenAI key, and the admin token on the server.

```sh
APDI_API_BIND_HOST=127.0.0.1 APDI_PUBLIC_DRAFT_PREVIEWS=1 docker compose up -d --build api
docker compose exec api alembic upgrade head
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1
```

The FastAPI read endpoints are:

- `GET /api/v1/public/live-intelligence` accepts `district`, `limit`, and
  `offset`. Counts and metrics cover the matching dataset. The returned lists
  are paginated independently with the same offset and limit.
- `GET /api/v1/public/live-intelligence/activity` accepts `limit` and returns
  execution history, extraction totals, and the status of the latest 08:00 slot.
- `GET /api/v1/public/live-intelligence/briefing` returns the most recent
  published edition or a null briefing.

Draft metrics count grouped, source-backed amounts with supported planning
stages. Verified implementation spending uses approved expenditure evidence
linked to verified developments with archived provenance. Conflicting
expenditure amounts for the same development are omitted until resolved.
A missing amount is displayed as unavailable. Draft previews, district
inference, duplicate grouping, and warnings leave the review records untouched.

### Enable the daily Docker worker

From the repository root, start the `daily` profile once and let the worker
manage the schedule. Replace any host cron or launchd entries that invoke
`scripts/run_daily_v32.sh`, `scripts/run_daily.py`, or the v53 runner on a timer.
The older commands can still be used independently for diagnosis.

```sh
docker compose --profile daily up -d --build pipeline
docker compose --profile daily logs -f pipeline
```

The worker uses the latest 08:00 Asia/Kolkata slot, including after a restart.
PostgreSQL serializes manual and scheduled v53 executions. Collection reuses
snapshots by source and content hash. Extraction skips successful snapshots and
commits candidate inserts together with snapshot processing status. Transient
scheduled failures can retry twice, at least 15 minutes between attempt starts.
The worker records interruptions on recovery. Execution-level metrics start
with the next v53 execution. Prior extraction totals come from the existing
per-snapshot history.

To run v53 manually after resolving an error, use:

```sh
docker compose exec api python -m app.intelligence_agents_v53 --retry-errors
```

The 8 AM worker checks the government registry and three Andhra Pradesh publisher
sections. It reads original articles with publication dates, covering a rolling
three-day window, and tries up to 24 snapshots per scheduled run. Manual
extraction defaults to 10. A configured `OPENAI_API_KEY` is required.

After primary extraction, the worker actively searches for a second source for
up to 24 recent draft projects per attempt using OpenAI web search, then fetches
and extracts eligible original articles. Search is limited to approved
publishers and named government sites. The review desk lists found URLs and
highlights documents that need manual checking. The worker never treats search
snippets as evidence.

Automatic publication is limited to explicitly dated milestones. Two original
articles from distinct publishers must agree on the project, district, milestone
date and stage, with exact evidence excerpts. Shared bylines, wire copy, near
duplicates, conflicts, existing projects and claims with numeric estimates stay
in the review queue. The daily edition contains newly verified items and links
to both sources. Runs with no qualifying items leave the latest edition in place.
Existing editions, including manually saved drafts, are preserved. The manual
v53 command still prepares draft briefings for editorial review.
