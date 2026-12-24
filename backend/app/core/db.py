"""Database engine and session helpers.

The engine is created when the app is built but connects lazily, on first use.
Business code receives an `AsyncSession` through the `get_session` dependency.

Staging and production connect through Supabase's session pooler (port 5432 on the
pooler host, which works over IPv4 from Render). Add `?ssl=require` to the URL there.
"""

from collections.abc import AsyncIterator
from typing import Any

from fastapi import Request
from sqlalchemy import event
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)


def create_engine(
    database_url: str,
    *,
    pool_size: int = 5,
    max_overflow: int = 5,
    statement_timeout_ms: int = 15_000,
) -> AsyncEngine:
    engine = create_async_engine(
        database_url,
        # pool_pre_ping drops dead connections, which matters behind Supabase's pooler.
        pool_pre_ping=True,
        pool_size=pool_size,
        max_overflow=max_overflow,
        # Give up waiting for a free connection after 10 s instead of hanging.
        pool_timeout=10,
        # Replace connections every 30 minutes so pooler restarts never leave stale ones.
        pool_recycle=1800,
    )
    if statement_timeout_ms > 0:
        _set_statement_timeout(engine, statement_timeout_ms)
    return engine


def _set_statement_timeout(engine: AsyncEngine, timeout_ms: int) -> None:
    # Set on each new connection with SET, which the pooler passes through in session
    # mode (startup parameters are not always passed on).
    @event.listens_for(engine.sync_engine, "connect")
    def _on_connect(dbapi_connection: Any, _record: Any) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute(f"SET statement_timeout = {int(timeout_ms)}")
        cursor.close()


async def get_session(request: Request) -> AsyncIterator[AsyncSession]:
    sessionmaker: async_sessionmaker[AsyncSession] = request.app.state.sessionmaker
    async with sessionmaker() as session:
        yield session
