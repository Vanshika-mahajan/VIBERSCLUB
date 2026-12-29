"""`/me`: creating and reading your own account (M1 step 1)."""

import uuid
from collections.abc import AsyncIterator
from datetime import date, timedelta

import pytest
from httpx import AsyncClient
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from tests.conftest import bearer, make_client, make_token


@pytest.fixture
async def engine(migrated_database: str) -> AsyncIterator[AsyncEngine]:
    eng = create_async_engine(migrated_database)
    yield eng
    await eng.dispose()


def _email() -> str:
    return f"viber-{uuid.uuid4().hex[:8]}@example.com"


async def test_no_token_is_401(client: AsyncClient) -> None:
    response = await client.get("/me")
    assert response.status_code == 401
    assert response.json()["code"] == "not_signed_in"


async def test_bad_token_is_401(client: AsyncClient) -> None:
    response = await client.get("/me", headers=bearer("nonsense"))
    assert response.status_code == 401
    assert response.json()["code"] == "invalid_token"


async def test_before_sign_up_get_me_is_404(client: AsyncClient) -> None:
    response = await client.get("/me", headers=bearer(make_token(email=_email())))
    assert response.status_code == 404
    assert response.json()["code"] == "not_signed_up"


async def test_post_me_creates_once_then_returns_the_same_account(client: AsyncClient) -> None:
    email = _email()
    headers = bearer(make_token(email=email))

    first = await client.post("/me", headers=headers)
    assert first.status_code == 201
    body = first.json()
    assert body["email"] == email
    assert body["status"] == "active"
    assert body["role"] == "viber"
    assert body["phone_verified"] is False
    assert body["age_verified"] is False

    again = await client.post("/me", headers=headers)
    assert again.status_code == 200
    assert again.json()["id"] == body["id"]

    read = await client.get("/me", headers=headers)
    assert read.status_code == 200
    assert read.json()["id"] == body["id"]


async def test_banned_account_is_403(client: AsyncClient, engine: AsyncEngine) -> None:
    sub = str(uuid.uuid4())
    headers = bearer(make_token(sub, email=_email()))
    assert (await client.post("/me", headers=headers)).status_code == 201
    async with engine.begin() as conn:
        await conn.execute(
            text("update app.users set status = 'banned' where auth_user_id = :sub"), {"sub": sub}
        )

    for response in (
        await client.get("/me", headers=headers),
        await client.post("/me", headers=headers),
    ):
        assert response.status_code == 403
        assert response.json()["code"] == "account_banned"


async def test_email_used_by_another_account_is_409(client: AsyncClient) -> None:
    email = _email()
    assert (await client.post("/me", headers=bearer(make_token(email=email)))).status_code == 201
    response = await client.post("/me", headers=bearer(make_token(email=email.upper())))
    assert response.status_code == 409
    assert response.json()["code"] == "email_in_use"


async def test_sign_in_not_configured_is_503(migrated_database: str) -> None:
    async for client in make_client(migrated_database, with_auth=False):
        response = await client.get("/me", headers=bearer(make_token()))
        assert response.status_code == 503
        assert response.json()["code"] == "auth_not_configured"


async def _insert_with_birthday(engine: AsyncEngine, born: date) -> None:
    async with engine.begin() as conn:
        await conn.execute(
            text(
                "insert into app.users (auth_user_id, date_of_birth, age_verified_at) "
                "values (gen_random_uuid(), :born, now())"
            ),
            {"born": born},
        )


async def test_database_refuses_under_18(engine: AsyncEngine) -> None:
    today = date.today()
    seventeen = today.replace(year=today.year - 17)
    with pytest.raises(IntegrityError, match="ck_users_adult"):
        await _insert_with_birthday(engine, seventeen)


async def test_database_accepts_18_and_over(engine: AsyncEngine) -> None:
    today = date.today()
    await _insert_with_birthday(engine, today.replace(year=today.year - 18) - timedelta(days=2))


async def test_birthday_needs_a_verification_time(engine: AsyncEngine) -> None:
    with pytest.raises(IntegrityError, match="ck_users_age_verified_together"):
        async with engine.begin() as conn:
            await conn.execute(
                text(
                    "insert into app.users (auth_user_id, date_of_birth) "
                    "values (gen_random_uuid(), '1990-01-01')"
                )
            )
