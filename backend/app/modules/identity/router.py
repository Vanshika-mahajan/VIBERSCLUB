"""`/me`: the signed-in person's own account.

- `POST /me` creates the account on first sign-in (201) and returns it afterwards (200).
- `GET /me` returns it, or 404 `not_signed_up` before `POST /me` was called.
Banned and deleted accounts get 403.
"""

import uuid
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import CurrentClaims
from app.core.db import get_session
from app.core.errors import ApiError
from app.modules.identity import service
from app.modules.identity.models import User

router = APIRouter(tags=["account"])

Session = Annotated[AsyncSession, Depends(get_session)]


class Me(BaseModel):
    id: uuid.UUID
    email: str | None
    status: str
    role: str
    phone_verified: bool
    age_verified: bool
    created_at: datetime

    @classmethod
    def of(cls, user: User) -> "Me":
        return cls(
            id=user.id,
            email=user.email,
            status=user.status,
            role=user.role,
            phone_verified=user.phone_verified_at is not None,
            age_verified=user.age_verified_at is not None,
            created_at=user.created_at,
        )


@router.post("/me", status_code=201)
async def create_me(claims: CurrentClaims, session: Session, response: Response) -> Me:
    user, created = await service.sign_up(session, claims)
    if not created:
        response.status_code = 200
    return Me.of(user)


@router.get("/me")
async def read_me(claims: CurrentClaims, session: Session) -> Me:
    user = await service.find_user(session, claims)
    if user is None:
        raise ApiError(404, "not_signed_up", "Finish signing up first.")
    service.ensure_can_act(user)
    return Me.of(user)
