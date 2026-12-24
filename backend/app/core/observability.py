"""Error reporting (Sentry) and logging.

Sentry is off unless SENTRY_DSN is set, so local runs and tests send nothing.
Before an event leaves the server, request bodies, cookies and auth headers are
removed: error reports must never carry passwords, tokens or private messages.
"""

import logging
import os
from typing import Any

import sentry_sdk

from app.core.config import Settings

SENSITIVE_HEADERS = {"authorization", "cookie", "set-cookie", "x-api-key"}


def scrub_event(event: Any, _hint: Any) -> Any:
    request = event.get("request")
    if isinstance(request, dict):
        request.pop("data", None)
        request.pop("cookies", None)
        headers = request.get("headers")
        if isinstance(headers, dict):
            for name in list(headers):
                if name.lower() in SENSITIVE_HEADERS:
                    headers[name] = "[removed]"
    return event


def init_sentry(settings: Settings) -> bool:
    """Turn on Sentry if a DSN is configured. Returns whether it is on."""
    if not settings.sentry_dsn:
        return False
    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        environment=settings.app_env,
        # Render sets this to the deployed commit, so each error names the version.
        release=os.environ.get("RENDER_GIT_COMMIT"),
        traces_sample_rate=settings.sentry_traces_sample_rate,
        max_request_body_size="never",
        before_send=scrub_event,
    )
    return True


def configure_logging(settings: Settings) -> None:
    """One line per log entry: time, level, where it came from, message."""
    logging.basicConfig(
        level=logging.DEBUG if settings.app_env == "local" else logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
        force=True,
    )
