"""Send one test error to Sentry, to prove alerts reach your phone.

Run where SENTRY_DSN is set (for example in Render's shell):
    uv run python -m app.tools.sentry_test
"""

import sys

import sentry_sdk

from app.core.config import get_settings
from app.core.observability import init_sentry


class SentryTestError(Exception):
    """A deliberate error, used only to test alerts."""


def main() -> int:
    if not init_sentry(get_settings()):
        print("SENTRY_DSN is not set, so there is nowhere to send the test error.")
        return 1
    try:
        raise SentryTestError("Test alert from the Vibers Club API. You can resolve this.")
    except SentryTestError as exc:
        sentry_sdk.capture_exception(exc)
    sentry_sdk.flush(timeout=10)
    print("Test error sent. Check Sentry and your phone.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
