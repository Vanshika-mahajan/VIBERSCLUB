"""Create app.users: one row per Vibers Club account.

The rules that must never break live in the database (Data Design, "Which rule lives
where"): known status and role values, adults only, and a date of birth only together
with the time it was verified.

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-29
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            server_default=sa.text("gen_random_uuid()"),
            nullable=False,
        ),
        sa.Column("auth_user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("email", postgresql.CITEXT(), nullable=True),
        sa.Column("phone", sa.Text(), nullable=True),
        sa.Column("phone_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("date_of_birth", sa.Date(), nullable=True),
        sa.Column("age_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("status", sa.Text(), server_default="active", nullable=False),
        sa.Column("role", sa.Text(), server_default="viber", nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.PrimaryKeyConstraint("id", name="pk_users"),
        sa.UniqueConstraint("auth_user_id", name="uq_users_auth_user_id"),
        sa.UniqueConstraint("email", name="uq_users_email"),
        sa.UniqueConstraint("phone", name="uq_users_phone"),
        sa.CheckConstraint(
            "status in ('active', 'banned', 'deleted')", name="ck_users_status_known"
        ),
        sa.CheckConstraint("role in ('viber', 'admin')", name="ck_users_role_known"),
        sa.CheckConstraint(
            "date_of_birth is null or date_of_birth <= "
            "((created_at at time zone 'Asia/Kolkata')::date - interval '18 years')",
            name="ck_users_adult",
        ),
        sa.CheckConstraint(
            "(date_of_birth is null) = (age_verified_at is null)",
            name="ck_users_age_verified_together",
        ),
        schema="app",
    )


def downgrade() -> None:
    op.drop_table("users", schema="app")
