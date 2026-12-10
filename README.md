# Andhra Pradesh Development Intelligence

APDI tracks public development projects, investments, infrastructure, and
government programmes across Andhra Pradesh. The dashboard shows district
coverage and source evidence. The daily briefing publishes qualifying verified
updates, and the review queue keeps leads that need an editor.

## Run locally

You'll need Docker Desktop and Node.js 20.9 or later with npm.

1. Copy the environment template from the repository root.

   ```sh
   cp .env.example .env
   openssl rand -hex 32
   ```

   Set `APDI_ADMIN_TOKEN` in `.env` to the generated value. Set
   `OPENAI_API_KEY` if you want extraction and automated source research.

2. Start PostgreSQL and FastAPI, then apply migrations.

   ```sh
   docker compose up -d --build api
   docker compose exec -T api alembic upgrade head
   ```

3. Start Next.js from the frontend directory.

   ```sh
   cd frontend
   npm ci
   npm run dev -- --hostname 127.0.0.1
   ```

| Page | What it shows |
| --- | --- |
| [Dashboard](http://127.0.0.1:3000/) | Verified developments, district map, and pipeline activity |
| [Daily briefing](http://127.0.0.1:3000/briefing-history) | Published editions and source links |
| [Review queue](http://127.0.0.1:3000/admin/review-workflow) | Drafts, search leads, and linked evidence. Requires the admin token. |
| [API docs](http://127.0.0.1:8000/docs) | Interactive FastAPI reference |

## Enable the 8 AM worker

From the repository root, with an OpenAI key configured:

```sh
docker compose --profile daily up -d --build pipeline
docker compose --profile daily logs -f pipeline
```

The worker runs at **08:00 India Standard Time** while Docker is running.
Learn how it checks sources, how retries work, and how to review a draft in
[Operations](docs/OPERATIONS.md).

## Develop and release

Work and push on `develop`. Merge tested changes into `main` for release.
The [Git workflow](docs/WORKFLOW.md) has the commands and checks. See the
[Data model](docs/DATA_MODEL.md) for where source evidence and editorial
decisions are stored.
