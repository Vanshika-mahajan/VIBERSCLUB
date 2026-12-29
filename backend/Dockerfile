# Vibers Club API image. Render builds it from this folder (see render.yaml at the repo root).
#   docker build -t vibers-api backend
#   docker run --rm -p 8000:8000 -e DATABASE_URL=... vibers-api
FROM python:3.12-slim

# uv installs the exact locked dependencies.
RUN pip install --no-cache-dir "uv==0.11.*"

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# Dependencies first, so code changes don't reinstall them.
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

COPY alembic.ini ./
COPY app ./app
COPY migrations ./migrations
COPY scripts ./scripts

# Never run as root inside the container.
RUN useradd --create-home --uid 10001 vibers
USER vibers

EXPOSE 8000
# Render sets PORT. --proxy-headers trusts Render's load balancer for the client address.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
