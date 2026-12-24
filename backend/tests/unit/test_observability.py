from app.core.config import Settings
from app.core.observability import init_sentry, scrub_event


def test_sentry_is_off_without_a_dsn() -> None:
    settings = Settings(app_env="test", database_url="postgresql+asyncpg://x/y")
    assert init_sentry(settings) is False


def test_scrub_removes_bodies_cookies_and_auth_headers() -> None:
    event = {
        "request": {
            "data": {"password": "hunter2"},
            "cookies": {"session": "abc"},
            "headers": {"Authorization": "Bearer t", "Cookie": "s=1", "Accept": "json"},
        }
    }
    out = scrub_event(event, None)
    assert "data" not in out["request"]
    assert "cookies" not in out["request"]
    assert out["request"]["headers"]["Authorization"] == "[removed]"
    assert out["request"]["headers"]["Cookie"] == "[removed]"
    assert out["request"]["headers"]["Accept"] == "json"


def test_events_without_a_request_are_left_alone() -> None:
    event = {"message": "worker failed"}
    assert scrub_event(event, None) == {"message": "worker failed"}
