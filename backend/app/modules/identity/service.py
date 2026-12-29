"""Accounts: create the Vibers Club account for a signed-in person, and look it up."""

import uuid

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import Claims
from app.core.errors import ApiError
from app.modules.identity.models import User


def _auth_id(claims: Claims) -> uuid.UUID:
    try:
        return uuid.UUID(claims.auth_user_id)
    except ValueError as exc:
        raise ApiError(401, "invalid_token", "Your sign-in isn't valid.") from exc


def ensure_can_act(user: User) -> None:
    """Refuse banned and deleted accounts. Every action by a Viber goes through this."""
    if user.status == "banned":
        raise ApiError(403, "account_banned", "This account has been banned.")
    if user.status == "deleted":
        raise ApiError(403, "account_deleted", "This account has been deleted.")


async def find_user(session: AsyncSession, claims: Claims) -> User | None:
    result = await session.execute(select(User).where(User.auth_user_id == _auth_id(claims)))
    return result.scalar_one_or_none()


async def sign_up(session: AsyncSession, claims: Claims) -> tuple[User, bool]:
    """Create the account if it doesn't exist yet. Safe to call any number of times.

    Returns the account and whether this call created it.
    """
    statement = (
        insert(User)
        .values(auth_user_id=_auth_id(claims), email=claims.email)
        .on_conflict_do_nothing(index_elements=[User.auth_user_id])
        .returning(User.id)
    )
    try:
        created_id = (await session.execute(statement)).scalar_one_or_none()
        await session.commit()
    except IntegrityError as exc:
        # The only other unique value is the email: another account already uses it.
        await session.rollback()
        raise ApiError(409, "email_in_use", "Another account already uses this email.") from exc

    user = await find_user(session, claims)
    if user is None:  # pragma: no cover - the row was just inserted or already existed
        raise ApiError(500, "internal_error", "Something went wrong. Please try again.")
    ensure_can_act(user)
    return user, created_id is not None
