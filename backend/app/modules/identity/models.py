"""The `users` table: one row per Vibers Club account (Data Design, People)."""

import uuid
from datetime import date, datetime
from typing import Literal

from sqlalchemy import CheckConstraint, Date, DateTime, Text, func, text
from sqlalchemy.dialects.postgresql import CITEXT, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import Base

Status = Literal["active", "banned", "deleted"]
Role = Literal["viber", "admin"]


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("status in ('active', 'banned', 'deleted')", name="status_known"),
        CheckConstraint("role in ('viber', 'admin')", name="role_known"),
        # Adults only, counted in India time on the day the account was made (ADR-0012).
        CheckConstraint(
            "date_of_birth is null or date_of_birth <= "
            "((created_at at time zone 'Asia/Kolkata')::date - interval '18 years')",
            name="adult",
        ),
        CheckConstraint(
            "(date_of_birth is null) = (age_verified_at is null)", name="age_verified_together"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()")
    )
    # The id Supabase gives the person when they sign in (the token's `sub`).
    auth_user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), unique=True)
    email: Mapped[str | None] = mapped_column(CITEXT, unique=True)
    # Filled in by phone verification (a later M1 step).
    phone: Mapped[str | None] = mapped_column(Text, unique=True)
    phone_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # Filled in only by the age check at sign-up (a later M1 step), never typed by the user.
    date_of_birth: Mapped[date | None] = mapped_column(Date)
    age_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(Text, server_default="active")
    role: Mapped[str] = mapped_column(Text, server_default="viber")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
