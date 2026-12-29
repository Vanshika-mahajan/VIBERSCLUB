"""Checks the sign-in token that Supabase gives a person, on every request.

Supabase signs each token with a private key and publishes the matching public
keys (a JWKS) at `<SUPABASE_URL>/auth/v1/.well-known/jwks.json`. We fetch those
keys, cache them, and check each token's signature, expiry, issuer and audience.
No request ever reaches the database with a token we have not checked.
"""

from dataclasses import dataclass
from typing import Annotated, Any, Protocol

import jwt
from fastapi import Depends, Request

from app.core.errors import ApiError

# Supabase gives every signed-in person this audience.
AUDIENCE = "authenticated"
# Asymmetric algorithms only: a shared-secret (HS256) token is refused.
ALGORITHMS = ["ES256", "RS256", "EdDSA"]
# Allow a minute of clock difference between Supabase and our server.
LEEWAY_SECONDS = 60


class KeyResolver(Protocol):
    """Finds the public key that signed a token. Tests pass their own."""

    def __call__(self, token: str) -> Any: ...


@dataclass(frozen=True)
class Claims:
    """What we trust from a checked token."""

    auth_user_id: str
    email: str | None
    phone: str | None


class TokenVerifier:
    def __init__(self, *, issuer: str, resolve_key: KeyResolver) -> None:
        self.issuer = issuer
        self._resolve_key = resolve_key

    @classmethod
    def for_supabase(cls, supabase_url: str) -> "TokenVerifier":
        base = supabase_url.rstrip("/")
        # PyJWKClient caches the keys and refetches when it meets a new key id,
        # so Supabase can rotate keys without a redeploy.
        client = jwt.PyJWKClient(
            f"{base}/auth/v1/.well-known/jwks.json", cache_keys=True, lifespan=600, timeout=5
        )

        def resolve(token: str) -> Any:
            return client.get_signing_key_from_jwt(token).key

        return cls(issuer=f"{base}/auth/v1", resolve_key=resolve)

    def verify(self, token: str) -> Claims:
        try:
            key = self._resolve_key(token)
            payload = jwt.decode(
                token,
                key,
                algorithms=ALGORITHMS,
                audience=AUDIENCE,
                issuer=self.issuer,
                leeway=LEEWAY_SECONDS,
                options={"require": ["exp", "sub", "aud", "iss"]},
            )
        except jwt.ExpiredSignatureError as exc:
            raise ApiError(401, "token_expired", "Your sign-in has expired.") from exc
        except jwt.PyJWKClientConnectionError as exc:
            raise ApiError(503, "auth_unavailable", "Sign-in can't be checked now.") from exc
        except jwt.PyJWTError as exc:
            raise ApiError(401, "invalid_token", "Your sign-in isn't valid.") from exc
        return Claims(
            auth_user_id=str(payload["sub"]),
            email=payload.get("email") or None,
            phone=payload.get("phone") or None,
        )


def get_claims(request: Request) -> Claims:
    """Dependency: the checked identity behind the request's Bearer token."""
    verifier: TokenVerifier | None = request.app.state.token_verifier
    if verifier is None:
        raise ApiError(503, "auth_not_configured", "Sign-in is not set up on this server.")
    header = request.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise ApiError(401, "not_signed_in", "Please sign in.")
    return verifier.verify(token.strip())


CurrentClaims = Annotated[Claims, Depends(get_claims)]
