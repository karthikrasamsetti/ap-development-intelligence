# APDI operations

## Daily source checks

1. At 08:00 India Standard Time, the Docker worker checks registered government
   sources and regional publisher sections. It collects dated original
   articles from a rolling three-day window.
2. It extracts source-backed drafts and actively searches approved publishers
   and government sites for a second source. Each attempt processes up to 24
   initial snapshots and searches up to 24 draft projects. It fetches eligible
   original pages and can process up to 24 additional source snapshots.
3. A new milestone can publish when two distinct sources agree on the project,
   district, stage, and event date, with exact passages saved from both.
   Conflicts, shared or syndicated coverage, unclear dates, and drafts with
   investment or job estimates remain in the review queue. Search results and
   documents without usable dated text are retained as leads for an editor.
4. Qualifying updates and both source links appear in the daily briefing.
   An empty run leaves the latest published edition visible. The worker
   preserves editions already saved for the same date.

The worker catches up on the latest scheduled slot after a restart. A failed or
partial run can retry twice, with at least 15 minutes between attempt starts.
Use this Docker worker as the single scheduler. Remove any old cron or launchd
jobs that also run APDI.

## Candidate sources & APTDC Tourism

Candidate portals in `backend/app/source_registry_v36.py`—including `ap-industries`, `pib-home`, `ap-gov`, and `ap-tourism` (`https://tourism.ap.gov.in/home`)—remain opt-in until explicitly activated via `activate_sources(...)`.

## Review a development

1. Open [Development review](http://127.0.0.1:3000/admin/review-workflow) and
   load the queue with your local admin token.
2. Select a draft. Read the original quote and check the links under
   **Second-source research**. Confirm the exact project, location, milestone,
   and date. Check amounts and whether a jobs figure is projected or realized.
3. Link a second snapshot with a verbatim quote. Resolve the field warnings,
   conflicts, and duplicates. Save the draft, then publish only when the
   evidence supports the wording.

The [briefing admin page](http://127.0.0.1:3000/admin/briefings) can generate and
publish an editorial edition for an unused date. The archive retains published
editions and their source dates.

## Inspect, restart, or run extraction

Run these from the repository root.

```sh
docker compose --profile daily ps
docker compose --profile daily logs --tail 100 pipeline
docker compose logs --tail 100 api
```

After a configuration change, recreate the affected containers.

```sh
docker compose --profile daily up -d --build api pipeline
```

To retry extraction on already collected snapshots:

```sh
docker compose exec -T api python -m app.intelligence_agents_v53 --no-collect --retry-errors
```

That manual command saves drafts. The scheduled worker handles active
second-source research and automatic publication.

## External runtime services (no API keys required)

- **Esri World Imagery & Reference Places**: Loaded in the browser by `APBoundaryMap.tsx` for satellite district rendering.
- **Open-Meteo Weather & Air Quality (`weather_api.py` / `/api/ap-weather`)**: Fetches 10-minute cached 28-district telemetry, US AQI, coastal wind advisories, and 24h trends (optionally writing to PostgreSQL `weather_snapshots`).
- **APWRIMS, CWC & PPA + Open-Meteo Catchment (`water_api.py` / `/api/water-grid`)**: Pairs statutory reservoir specs and official portal links (`https://apwrims.ap.gov.in/`, `https://cwc.gov.in/`, `https://ppa.gov.in/`) with live dam catchment rainfall.
- **Google News RSS (`/api/ap-pulse`) & Wikimedia Commons (`/api/ap-photos`)**: Supply live news headlines and attributed landmark photography when reachable, with graceful fallback.

## Local settings and storage

- `APDI_ADMIN_TOKEN` protects editorial endpoints. `OPENAI_API_KEY` runs
  LLM extraction, research, and OpenAI-backed multi-agent synthesis (`POST /api/v1/public/ai-agents/run` and `/api/ai-agents`). Keep both in the ignored root `.env`.
- `APDI_PUBLIC_DRAFT_PREVIEWS=1` enables unverified previews on a personal
  instance. Keep previews off when the app is shared.
- `APDI_API_BIND_HOST=127.0.0.1` binds the API to localhost. For a frontend
  running on the same machine, `frontend/.env.local` can set
  `APDI_API_URL=http://127.0.0.1:8000`.
- PostgreSQL data and archived source PDFs live in the Docker volumes
  `apdi_pgdata` and `apdi_source_archive`. Use
  `docker compose --profile daily stop` to stop the app while preserving these
  volumes. Store database exports and archived documents outside Git.
