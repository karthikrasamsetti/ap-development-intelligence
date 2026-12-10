#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p logs
# Host cron calls Docker; DB volumes remain intact.
docker compose run --rm --no-deps api python -m app.daily_pipeline_v32 >> logs/apdi-daily.log 2>&1
