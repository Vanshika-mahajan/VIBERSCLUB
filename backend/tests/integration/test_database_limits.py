"""The engine applies our safety limits to every connection it opens."""

from sqlalchemy import text

from app.core.db import create_engine


async def test_statement_timeout_is_set_on_each_connection(migrated_database: str) -> None:
    engine = create_engine(migrated_database, statement_timeout_ms=1234)
    try:
        async with engine.connect() as conn:
            value = (await conn.execute(text("SHOW statement_timeout"))).scalar_one()
        assert value == "1234ms"
    finally:
        await engine.dispose()


async def test_slow_query_is_cancelled(migrated_database: str) -> None:
    engine = create_engine(migrated_database, statement_timeout_ms=200)
    try:
        async with engine.connect() as conn:
            try:
                await conn.execute(text("SELECT pg_sleep(2)"))
            except Exception as exc:  # the driver raises QueryCanceledError
                assert "statement timeout" in str(exc)
            else:
                raise AssertionError("a 2 s query should be cancelled after 200 ms")
    finally:
        await engine.dispose()


async def test_zero_means_no_limit(migrated_database: str) -> None:
    engine = create_engine(migrated_database, statement_timeout_ms=0)
    try:
        async with engine.connect() as conn:
            value = (await conn.execute(text("SHOW statement_timeout"))).scalar_one()
        assert value == "0"
    finally:
        await engine.dispose()
