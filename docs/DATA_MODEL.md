# APDI data model

## Database tables (verified evidence & pipeline)

| Data | Purpose |
| --- | --- |
| `ingestion_snapshots` | Source URL, publisher, collection time, content hash, and saved source text |
| `sources` | Publication details associated with a source URL |
| `review_candidates` | Draft development claims, evidence quotes, and review status |
| `candidate_evidence` | A candidate's exact supporting excerpts linked to saved snapshots |
| `review_audit_events` | Source search leads, editorial decisions, and publication history |
| `developments` | Verified development records used by the dashboard and briefings |
| `daily_briefings` | Saved dated editions with their publication status and source links |
| `weather_snapshots` | Recorded Open-Meteo weather, wind & AQI snapshots per district (`backend/app/weather_api.py`) |
| `apdi_pipeline_executions` and `apdi_agent_runs` | Scheduled or manual execution history and per-snapshot extraction results |

An article's publication date, the collection time, the project's milestone date, and the briefing date are separate. Proposed investment is different from reviewed expenditure, and expected jobs are different from jobs already created. Missing figures remain unset.

A draft may be published after independent evidence supports its specific identity, location, and milestone. The edition stores the verified wording and source links at publication time.

## Curated knowledge, GIS & tourism datasets

| File / Endpoint | Purpose |
| --- | --- |
| `frontend/public/data/ap-districts-28.geojson` | 28-district boundary polygons including Markapuram and Polavaram (derived from `ap-districts.geojson`) |
| `frontend/lib/apKnowledge.ts` | History, Present, Future AP (2025–2047), Cultural/GI entries, and all 28 district dossiers |
| `frontend/lib/apElectoral.ts` & `frontend/lib/apDemographics.ts` | 25 Lok Sabha & 175 Assembly seats plus statutory 2011 Census population, 2026 estimates, Sec. 26 (225) & 50% Expansion (`263 MLA / 38 MP`) Delimitation models with Women 33% / SC / ST estimators |
| `frontend/lib/apTourism.ts` & `backend/app/tourism_api.py` | Curated APTDC destinations, Haritha stays, and circuits linked to `https://tourism.ap.gov.in/home` |
| `frontend/lib/apExtended.ts` & `frontend/lib/apPhase2.ts` | Citizen welfare/MSME schemes, GSDP mix, industrial corridors, AP Fiscal Budget, rail corridors, irrigation grids, festivals, and Telugu labels |
| `frontend/lib/apAgriculture.ts`, `frontend/lib/apDirectory.ts` & `frontend/lib/apMedia.ts` | 28-district agro-climatic soil/crop profiles, 77 divisions/towns/highways/symbols/sports-innovation directory, AI-vs-real image helper (`isAiGeneratedMedia` + corner `ⓘ` popover), and multi-source `/api/ap-photos` resolver |
| `frontend/lib/apExportCard.ts` | Client-side Canvas PNG infographic generator for 28-district and `263 MLA / 38 MP` Delimitation summary share cards |
| `frontend/app/opengraph-image.tsx`, `frontend/app/sitemap.ts` & `frontend/app/showcase/page.tsx` | Dynamic OpenGraph/Twitter social link preview image, public route sitemap, and executive platform showcase |
| `frontend/lib/apGeoPins.ts` | District HQ coordinates and GPS pins for airports, seaports, mega hubs, and tourism landmarks |
| `frontend/lib/apQuiz.ts` & `frontend/lib/apDataSources.ts` | Interactive AP quiz dataset and typed provenance catalog (`apDataSources.ts`) |
| `backend/app/ap_agents_api.py` & `frontend/app/api/ai-agents/route.ts` | LangGraph multi-agent orchestration (`/run`, live SSE `/stream`, and 4-agent `/council` debate) separating verified DB records, curated knowledge, APTDC data, and live RSS |
| `backend/app/weather_api.py` & `frontend/app/api/ap-weather/route.ts` | Live 28-district forecast, US AQI, coastal wind advisories, 10-min TTL cache, and 24h snapshot history |
| `backend/app/water_api.py` & `frontend/app/api/water-grid/route.ts` | Statutory CWC/APWRIMS/PPA dam specs paired with live Open-Meteo catchment rainfall |
| `backend/app/sources_catalog_api.py` & `frontend/app/api/data-sources/route.ts` | Combined view of allowlisted sources (`source_registry.py`), candidate opt-in portals (`source_registry_v36.py`), and external live APIs |
