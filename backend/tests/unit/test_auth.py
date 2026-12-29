"""The sign-in token check: only tokens Supabase really signed, for us, still valid."""

import pytest

from app.core.auth import TokenVerifier
from app.core.errors import ApiError
from tests.conftest import OTHER_KEY, TEST_ISSUER, make_token, make_verifier


def _code(token: str, verifier: TokenVerifier | None = None) -> str:
    with pytest.raises(ApiError) as caught:
        (verifier or make_verifier()).verify(token)
    return caught.value.code


def test_valid_token_gives_the_person() -> None:
    claims = make_verifier().verify(
        make_token("6f1c1d3e-6d8a-4c0e-9d5b-1f2a3b4c5d6e", email="a@b.co")
    )
    assert claims.auth_user_id == "6f1c1d3e-6d8a-4c0e-9d5b-1f2a3b4c5d6e"
    assert claims.email == "a@b.co"


def test_expired_token_is_refused() -> None:
    assert _code(make_token(expires_in=-120)) == "token_expired"


def test_small_clock_difference_is_allowed() -> None:
    # Expired 30 s ago is within the 60 s leeway.
    make_verifier().verify(make_token(expires_in=-30))


def test_wrong_audience_is_refused() -> None:
    assert _code(make_token(audience="anon")) == "invalid_token"


def test_wrong_issuer_is_refused() -> None:
    assert _code(make_token(issuer="https://other.supabase.co/auth/v1")) == "invalid_token"


def test_token_signed_with_another_key_is_refused() -> None:
    assert _code(make_token(key=OTHER_KEY)) == "invalid_token"


def test_shared_secret_tokens_are_refused() -> None:
    secret = "a-shared-secret-that-is-long-enough-for-hs256!"  # noqa: S105 - test only
    verifier = TokenVerifier(issuer=TEST_ISSUER, resolve_key=lambda _t: secret)
    assert _code(make_token(key=secret, algorithm="HS256"), verifier) == "invalid_token"


def test_garbage_is_refused() -> None:
    assert _code("not-a-token") == "invalid_token"


def test_supabase_issuer_comes_from_the_project_url() -> None:
    verifier = TokenVerifier.for_supabase("https://abcd1234.supabase.co/")
    assert verifier.issuer == "https://abcd1234.supabase.co/auth/v1"
