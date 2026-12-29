"""Shared test fixtures.

Integration tests need a real Postgres with pgvector. They use TEST_DATABASE_URL,
defaulting to the database created by docker-compose.yml. That database may be wiped.
"""

import os
import time
import uuid
from collections.abc import AsyncIterator
from typing import Any

import jwt
import pytest
from alembic import command
from alembic.config import Config
from cryptography.hazmat.primitives.asymmetric import ec
from httpx import ASGITransport, AsyncClient

from app.core.auth import TokenVerifier
from app.core.config import Settings
from app.main import create_app

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/vibers_test"
)


def alembic_config(database_url: str = TEST_DATABASE_URL) -> Config:
    config = Config("alembic.ini")
    config.set_main_option("sqlalchemy.url", database_url)
    config.attributes["configure_logger"] = False
    return config


@pytest.fixture(scope="session")
def migrated_database() -> str:
    """Bring the test database to the latest migration once per test run."""
    command.upgrade(alembic_config(), "head")
    return TEST_DATABASE_URL


def make_settings(database_url: str) -> Settings:
    return Settings(app_env="test", database_url=database_url)


async def make_client(database_url: str, *, with_auth: bool = True) -> AsyncIterator[AsyncClient]:
    app = create_app(
        make_settings(database_url), token_verifier=make_verifier() if with_auth else None
    )
    transport = ASGITransport(app=app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client
    await app.state.engine.dispose()


@pytest.fixture
async def client(migrated_database: str) -> AsyncIterator[AsyncClient]:
    async for c in make_client(migrated_database):
        yield c


# --- Sign-in tokens for tests -------------------------------------------------------
# Tests sign their own tokens with a throwaway key, the way Supabase signs real ones.

TEST_ISSUER = "https://test-project.supabase.co/auth/v1"
_SIGNING_KEY = ec.generate_private_key(ec.SECP256R1())
OTHER_KEY = ec.generate_private_key(ec.SECP256R1())


def make_verifier() -> TokenVerifier:
    public_key = _SIGNING_KEY.public_key()
    return TokenVerifier(issuer=TEST_ISSUER, resolve_key=lambda _token: public_key)


def make_token(
    sub: str | None = None,
    *,
    email: str | None = "viber@example.com",
    expires_in: int = 3600,
    audience: str = "authenticated",
    issuer: str = TEST_ISSUER,
    key: Any = None,
    algorithm: str = "ES256",
) -> str:
    now = int(time.time())
    claims: dict[str, Any] = {
        "sub": sub or str(uuid.uuid4()),
        "aud": audience,
        "iss": issuer,
        "iat": now,
        "exp": now + expires_in,
        "role": "authenticated",
    }
    if email is not None:
        claims["email"] = email
    return jwt.encode(claims, key or _SIGNING_KEY, algorithm=algorithm)


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}
