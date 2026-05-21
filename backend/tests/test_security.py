"""Démontre les protections contre les injections et la nécessité d'auth."""


def test_search_with_sql_injection_payload_returns_401(client):
    """Une tentative d'injection SQL via les query params doit être bloquée
    par l'auth (avant même que les params ne soient évalués), et ne pas
    crasher le serveur."""
    r = client.get(
        "/offers/search",
        params={"skills": "react'; DROP TABLE users;--", "title": "dev"},
    )
    assert r.status_code in (401, 403)


def test_admin_endpoints_reject_unauthenticated(client):
    """Aucun endpoint /admin/* ne doit être atteignable sans token."""
    for path in ("/admin/offers", "/admin/users"):
        r = client.get(path)
        assert r.status_code in (401, 403), f"{path} accessible sans auth"


def test_payload_validation_rejects_bad_input(client):
    """Pydantic doit rejeter les payloads malformés (422) plutôt que crasher."""
    r = client.get("/offers/search")  # manque skills + title (Query required)
    # 401 (auth checked first) OU 422 (validation)
    assert r.status_code in (401, 403, 422)
