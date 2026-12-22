# Andhra Pradesh Development Intelligence (APDI)

APDI is a unified **Andhra Pradesh Encyclopedia, Satellite GIS Atlas, Electoral & Constituency Tracker, APTDC Tourism Guide, and Multi-Agent AI Platform**. It combines curated knowledge across **History, Present, and Swarna Andhra @ 2047** with live publisher feeds, official **APTDC Tourism (`https://tourism.ap.gov.in/home`)** circuits, and evidence-gated development records across all **28 districts**.

## Key Features

- **Unified Flagship Portal (`/`) & Progressive Focus UI**: Calm **Focus Mode** 5-workspace sidebar (with toggleable full **Explorer Mode**), 1-click **`⊞ All Tools` Launchpad Grid**, in-page **`HubSubNav`** workspace tabs, custom APDI SVG emblem, 60-second Guided Tour, Spotlight PNG & URL Deep-Link (`?district=`) sharing, OpenGraph/Twitter social previews, `sitemap.xml`, live telemetry ticker & alert bell, **Light / Obsidian Dark / ✦ Holo-FX** themes, English / Telugu (`తెలుగు`) toggle, `⌘K` Command Palette, PWA Install, and voice-enabled AI Copilot.
- **Amaravati Capital Hub, 9 Theme Cities & 3D Blueprints (`/amaravati`)**: Dedicated deep-dive capital ledger tracking 22 Government (10), Private/Institutional (6), and Flood/ORR/Bridge/Rail (6) packages with `%` progress, Done vs. Remaining checklists, interactive 9 Theme Cities Masterplan Map, rotatable 3D Isometric Skyline, per-project Blueprint & Design Gallery Drawer (Wikimedia real construction photos + 3D model galleries + Foster + Partners / Genesis Planners / Perkins&Will references), and live daily/weekly RSS + APCRDA tracking.
- **AP Projects Space & Feature Suite (`/projects`)**: Unified statewide portfolio covering Government, Private Corporate, PPP Corridors & Regional Civic projects alongside SVG completion charts, Cabinet Policies, and the complete APDI Feature Directory.
- **AP ↔ UAE Strategic Corridor & 7-Emirates Twin (`/uae`)**: Experimental bilateral trade, port (`DP World / Khalifa Port ↔ Vizag / Kakinada`), Masdar clean hydrogen, Gulf aviation & Telugu NRI diaspora corridor tracker paired with an interactive Esri satellite map & live Open-Meteo telemetry sandbox across all 7 UAE Emirates plus an **AP District ↔ Emirate Twin Comparator**.
- **Admin Command Center, Security & Free Hosting (`/admin`, [Deployment Guide](docs/DEPLOYMENT.md))**: Rate limiting (`429 Retry-After`), 6h AI prompt & API response caching (`Upstash Redis` + local LRU fallback), CSP/HSTS/timing-safe HMAC admin cookies, OpenAI spend caps, and `/admin` UI controls to require/approve user AI passkeys or pause/switch engines live.
- **Analytics Hub (`/analytics`) & 3D Skyline (`/horizon-3d`)**: 7 synchronized SVG visualizations (2024 Mandate Donut, 28-District Leaderboard Bars, Live Temp vs AQI Scatter, GSDP 2047 Sector Curves, Reservoir Storage Bars, Capability Heatmap) plus an interactive rotatable 3D isometric district column view and CSV export.
- **Weather Radar (`/weather`) & Reservoirs Grid (`/water-grid`)**: Live 28-district Open-Meteo temperature, US AQI, coastal wind advisories, 24h trend sparklines, plus APWRIMS/CWC/PPA statutory dam capacities paired with live Open-Meteo catchment rainfall.
- **AI Agents Studio (`/ai-agents`), AI Impact Lab (`/ai-lab`) & Research Notebook (`/notebook`)**: Real-time FastAPI/Next.js SSE streaming LangGraph multi-agent orchestration (Router, Historian, Future Analyst, Tourism Concierge, Electoral Analyst, 4-Agent Policy Council) with voice input (`en-IN` / `te-IN`), Swarna Andhra 2047 simulator, Sector Readiness Radar, AP Quiz, and a printable Watchlist + Notes Dossier compiler (`/notebook`).
- **Data Sources & Provenance (`/sources`)**: Full audit of allowlisted govt portals (`source_registry.py`), live APIs, pipeline architecture flow, trust badges (`SourceBadge`), and one-click CSV/JSON/GeoJSON Open Data downloads.
- **AP Visual Atlas (`/gallery`) & Real-First Photo Engine (`/api/ap-photos`)**: Dynamic Creative Commons & Public Domain photography fetched live from **Wikimedia Commons**, **Wikipedia REST**, and **Openverse** across all 28 districts, rivers, dams, heritage monuments, and GI crafts, rendered cleanly without text clutter via `<APSmartImage />` with a compact top-right **`ⓘ`** metadata popover (`i·AI` pill on AI fallback visuals).
- **AP Towns, Highways, Symbols & Innovation Directory (`/directory`)**: Searchable compendium of **28 Districts**, **77 Revenue Divisions**, major towns/mandals, PIN prefixes, National Highways, South Coast Railway Zone, spiritual circuits, State Symbols, and AP Sports/Cinema/Startups.
- **District Crop, Weather Alerts, Port Wind & 6-Axis Radar Compare (`/economy`, `/weather`, `/compare`, `/districts`)**: Live coastal port berth wind monitoring, real-time heatwave/gale/rain alerts, 6-axis district radar comparison, and one-click downloadable **PNG Infographic Cards** (`/districts` & `/constituencies`).
- **Real Satellite District Map (`/ap-map` & `/districts`)**: Web Mercator **Esri World Imagery** satellite tiles aligned to all **28 district polygons** (including Markapuram and Polavaram) with auto-zoom, rail corridor GIS tracks, interactive 175 MLA Assembly Constituency pins, 263 Delimitation `+Δ` choropleth layer, and clickable GPS pins.
- **AP Encyclopedia (`/encyclopedia`)**: Interactive historical timeline scrubber (`230 BCE → 2047`), Satavahana-to-modern history, present economic pillars, Swarna Andhra 2047 roadmap, Cultural & GI Tag dictionary, and all 28 district dossiers with PDF/Markdown export and live Open-Meteo district weather.
- **Constituencies, 2029 Swing & 50% Delimitation Simulator (`/constituencies`)**: All **25 Lok Sabha** and **175 Assembly** constituencies plus **AP-only 50% Expansion Delimitation Calculator (`175 → 263` MLAs & `25 → 38` Lok Sabha MPs)**, Sec. 26 (`225`), **33% Women / SC / ST quota estimator**, interactive **2029 Swing Simulator**, and CSV export.
- **AP Tourism & Festival Explorer (`/tourism`)**: Integrated with **APTDC (`https://tourism.ap.gov.in/home`)** destinations, Haritha stays, signature circuits, Wikimedia Commons photography, annual festival calendar, and a 3-day AI Trip Concierge.
- **Economy, Fiscal Budget, Transit Calculator & Citizen Schemes (`/economy`, `/future-ap`, `/schemes`, `/compare`)**: GSDP sectoral composition, FY Budget category explorer, VCIC/CBIC/HBIC industrial corridors, inter-district road/rail/port/airport Transit Calculator, 48.8 GW clean-energy targets, Polavaram/Veligonda irrigation grids, and citizen schemes eligibility wizard.
- **Multi-Agent AI Studio (`/ai-agents` & `/ask-ap`)**: LangGraph multi-agent orchestration (Router, Historian, Future Analyst, Tourism Concierge, Electoral Analyst, Verification Sentinel) with voice input (`en-IN` / `te-IN`) and streaming synthesis.

## Run locally

You'll need Docker Desktop and Node.js 20.9 or later with npm.

1. Copy the environment template from the repository root.

   ```sh
   cp .env.example .env
   openssl rand -hex 32
   ```

   Set `APDI_ADMIN_TOKEN` in `.env` to the generated value. Set `OPENAI_API_KEY` if you want LLM extraction, automated second-source research, and OpenAI-backed multi-agent synthesis. (Without `OPENAI_API_KEY` or Docker running, the frontend encyclopedia, satellite map, tourism portal, electoral tracker, and grounded multi-agent fallback remain functional.)

2. Start PostgreSQL and FastAPI, then apply migrations.

   ```sh
   docker compose up -d --build api
   docker compose exec -T api alembic upgrade head
   docker compose exec -T api python -c "from app.db import engine, Base; from app import models; Base.metadata.create_all(bind=engine)"
   ```

3. Start Next.js from the frontend directory.

   ```sh
   cd frontend
   npm ci
   npm run dev -- --hostname 127.0.0.1
   ```

| Page | What it shows |
| --- | --- |
| [AP Portal & Atlas](http://127.0.0.1:3000/) | Unified showcase, satellite map, live pulse, and district-filtered modules |
| [APDI Highlights & Tour](http://127.0.0.1:3000/showcase) | 6-pillar platform showcase, PNG card exporter & share links |
| [Analytics Hub](http://127.0.0.1:3000/analytics) | 7 interactive SVG charts (Donut, Scatter, Area, Bars, Heatmap) with synced filters |
| [AP Encyclopedia](http://127.0.0.1:3000/encyclopedia) | Timeline scrubber (`230 BCE–2047`), History, Present, Future & GI tags |
| [Constituencies](http://127.0.0.1:3000/constituencies) | 175 Assembly & 25 Lok Sabha seats, 2029 Swing & 50% Delimitation (`263 MLA / 38 MP`) |
| [AP Tourism (APTDC)](http://127.0.0.1:3000/tourism) | Destinations, circuits, festivals, weather & `tourism.ap.gov.in` links |
| [AP Visual Atlas](http://127.0.0.1:3000/gallery) | Live Wikimedia Commons, Wikipedia & Openverse photography across 28 districts |
| [AP Directory](http://127.0.0.1:3000/directory) | 77 Revenue Divisions, Towns/Mandals, PINs, Highways, Rail & State Symbols |
| [Economy & Corridors](http://127.0.0.1:3000/economy) | GSDP mix, Fiscal Budget, Crop & Soil Atlas, Transit Calculator, ports & corridors |
| [Districts (28)](http://127.0.0.1:3000/districts) | All 28 district dossiers, live weather, and printable/Markdown export |
| [Satellite Map](http://127.0.0.1:3000/ap-map) | Esri World Imagery satellite GIS with Rail GIS, GPS pins & electoral/dev layers |
| [Compare Districts](http://127.0.0.1:3000/compare) | Side-by-side census, 225 delimitation & logistics comparison |
| [AP ↔ UAE Twin (Experimental)](http://127.0.0.1:3000/uae) | AP ↔ UAE strategic corridors, 7-Emirates satellite/weather sandbox & district twin comparator |
| [Amaravati Capital Hub](http://127.0.0.1:3000/amaravati) | 22 capital packages (Govt/Private/Civic), 9 Theme Cities map, 3D Skyline, blueprints & daily tracker |
| [Projects Space & Features](http://127.0.0.1:3000/projects) | Statewide Govt/Private/PPP/Regional portfolio, completion charts & full feature directory |
| [AI Agents Studio](http://127.0.0.1:3000/ai-agents) | Voice & real-time SSE streaming multi-agent workbench |
| [AI Impact Lab & Quiz](http://127.0.0.1:3000/ai-lab) | Swarna Andhra 2047 GSDP What-If Simulator, 4-Agent AI Council Debate, Sector Radar & AP Quiz |
| [Research Notebook](http://127.0.0.1:3000/notebook) | Watchlist + personal notes & printable PDF/Markdown dossier builder |
| [Weather & Climate Radar](http://127.0.0.1:3000/weather) | Live 28-district temperature, AQI, coastal wind advisories & 5-day forecast |
| [3D Horizon Skyline](http://127.0.0.1:3000/horizon-3d) | Interactive 3D isometric extruded map across all 28 AP districts |
| [Reservoirs & Water Grid](http://127.0.0.1:3000/water-grid) | Polavaram, Dowleswaram, Prakasam Barrage, Srisailam & Veligonda command simulator |
| [Data Sources & Flow](http://127.0.0.1:3000/sources) | Upstream APIs, allowlisted govt portals, trust badges & pipeline architecture |
| [Daily Briefing](http://127.0.0.1:3000/briefing-history) | Published editions and source links |
| [Admin Command Center](http://127.0.0.1:3000/admin) | AI access policies, passkey approvals, rate limits, cache flush & OpenAI budget caps |
| [Review Queue](http://127.0.0.1:3000/admin/review-workflow) | Drafts, search leads, and linked evidence (requires `APDI_ADMIN_TOKEN`) |
| [API Docs](http://127.0.0.1:8000/docs) | Interactive FastAPI reference |

## Enable the 8 AM worker

From the repository root, with an OpenAI key configured:

```sh
docker compose --profile daily up -d --build pipeline
docker compose --profile daily logs -f pipeline
```

The worker runs at **08:00 India Standard Time** while Docker is running. Learn how it checks sources, how retries work, and how to review a draft in [Operations](docs/OPERATIONS.md).

## Develop and release

Work and push on `develop`. Merge tested changes into `main` for release. The [Git workflow](docs/WORKFLOW.md) has the commands and checks. See the [Data model](docs/DATA_MODEL.md) for where source evidence, curated datasets, and editorial decisions are stored.
