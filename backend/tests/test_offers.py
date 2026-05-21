def test_search_without_auth_returns_401(client):
    r = client.get("/offers/search?skills=react&title=dev")
    assert r.status_code in (401, 403)


def test_detail_without_auth_returns_401(client):
    r = client.get("/offers/detail?job_id=some-slug")
    assert r.status_code in (401, 403)
