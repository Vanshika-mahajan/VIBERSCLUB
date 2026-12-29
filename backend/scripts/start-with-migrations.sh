#!/bin/sh
# Start command for Render's free plan, which has no pre-deploy step:
# apply database migrations, then start the API. If a migration fails the
# container exits and Render keeps the previous version running.
set -e
alembic upgrade head
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --proxy-headers --forwarded-allow-ips='*'
