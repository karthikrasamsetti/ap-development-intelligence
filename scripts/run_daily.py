"""Portable one-shot runner; call via cron or launchd at 08:00 Asia/Kolkata."""
from pathlib import Path
import subprocess, sys, os, datetime
root = Path(__file__).resolve().parents[1]
logdir = root / '.apdi-run-logs'
logdir.mkdir(exist_ok=True)
with (logdir / 'daily.log').open('a') as f:
    f.write(f'\n=== {datetime.datetime.now().astimezone().isoformat()} ===\n')
    result = subprocess.run([sys.executable,'-m','app.daily_cli'], cwd=root/'backend', stdout=f, stderr=subprocess.STDOUT, env=os.environ.copy())
raise SystemExit(result.returncode)
