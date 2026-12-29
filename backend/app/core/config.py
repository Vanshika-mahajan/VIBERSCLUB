"""Application settings, read from environment variables (or a local `.env` file).

Every setting the backend needs is declared here, so a missing or malformed value
fails at startup with a clear message instead of deep inside a request.
"""

from functools import lru_cache
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: Literal["local", "test", "staging", "production"] = "local"

    # SQLAlchemy URL using the asyncpg driver, e.g.
    # postgresql+asyncpg://postgres:postgres@localhost:5432/vibers
    database_url: str
    # Connections each API process keeps open. Supabase's pooler limits the total,
    # so keep pool size plus overflow small and multiply by the number of copies.
    database_pool_size: int = 5
    database_max_overflow: int = 5
    # Any single query slower than this is cancelled, so one slow query cannot jam
    # every connection. 0 means no limit.
    database_statement_timeout_ms: int = 15_000

    # Comma-separated list of website origins allowed to call the API from a browser.
    cors_allowed_origins: str = "http://localhost:3000"

    # The Supabase project URL, e.g. https://abcd1234.supabase.co (Project Settings > API).
    # Used to check sign-in tokens. Empty means sign-in is off (some local work, tests).
    supabase_url: str | None = None

    # Sentry error reporting. Empty means off (local development and tests).
    sentry_dsn: str | None = None
    # Share of requests whose timing is recorded for performance views (0 to 1).
    sentry_traces_sample_rate: float = 0.0

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_allowed_origins.split(",") if o.strip()]

    @field_validator("database_url")
    @classmethod
    def _require_asyncpg(cls, value: str) -> str:
        if not value.startswith("postgresql+asyncpg://"):
            raise ValueError("DATABASE_URL must start with postgresql+asyncpg://")
        return value

    @field_validator("supabase_url")
    @classmethod
    def _require_https(cls, value: str | None) -> str | None:
        if not value:
            return None
        if not value.startswith("https://"):
            raise ValueError("SUPABASE_URL must start with https://")
        return value.rstrip("/")


@lru_cache
def get_settings() -> Settings:
    return Settings()  # values come from the environment
