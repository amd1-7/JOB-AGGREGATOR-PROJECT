import os

# Set required env vars before importing app
os.environ.setdefault("CLERK_JWKS_URL", "https://example.com/jwks")
os.environ.setdefault("CLERK_SECRET_KEY", "test_secret")
os.environ.setdefault("IA_SECRET", "test_ia")
os.environ.setdefault("WLV_API_KEY", "test_wlv")
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///:memory:")

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client():
    from app.main import app
    with TestClient(app) as c:
        yield c
