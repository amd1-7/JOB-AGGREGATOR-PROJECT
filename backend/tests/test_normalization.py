from app.normalization import normalize_offer, parse_date


def test_normalize_full_offer():
    raw = {
        "id": "abc123",
        "seoAlias": "dev-fullstack-acme",
        "profession": {"langContent": {"en": {"displayName": "Full Stack Developer"}}},
        "smallCompany": {"name": "Acme"},
        "details": {
            "salary": {"min": 45, "max": 60},
            "remotePolicy": {"frequency": "hybrid"},
        },
        "contractTypes": ["permanent"],
        "formattedPlaces": ["Paris"],
        "skillsList": [{"name": "Python"}, {"name": "React"}],
        "descriptionPreview": "Looking for a great dev",
        "publishDate": "2025-05-01T10:00:00Z",
    }
    out = normalize_offer(raw)
    assert out["wlv_id"] == "dev-fullstack-acme"
    assert out["title"] == "Full Stack Developer"
    assert out["company"] == "Acme"
    assert out["location"] == "Paris"
    assert out["contract_type"] == "permanent"
    assert out["remote"] == "hybrid"
    assert out["salary_min"] == 45
    assert out["salary_max"] == 60
    assert out["skills"] == ["Python", "React"]
    assert out["posted_at"] is not None


def test_normalize_minimal_offer():
    out = normalize_offer({})
    assert out["wlv_id"] == ""
    assert out["company"] == "—"
    assert out["skills"] == []
    assert out["posted_at"] is None


def test_normalize_drops_empty_skills():
    raw = {"skillsList": [{"name": "Go"}, {}, {"name": ""}, {"name": "Rust"}]}
    out = normalize_offer(raw)
    assert out["skills"] == ["Go", "Rust"]


def test_parse_date():
    assert parse_date(None) is None
    assert parse_date("") is None
    assert parse_date("not-a-date") is None
    parsed = parse_date("2025-01-15T10:00:00Z")
    assert parsed is not None
    assert parsed.year == 2025
