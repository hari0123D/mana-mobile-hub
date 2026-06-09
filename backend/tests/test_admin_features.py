"""Tests for iteration 2: JWT verify, change-password, bulk products, PUT endpoints."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
try:
    with open('/app/frontend/.env') as f:
        for line in f:
            if line.startswith('REACT_APP_BACKEND_URL='):
                BASE_URL = line.split('=', 1)[1].strip().rstrip('/')
except Exception:
    pass

API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def token(s):
    r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
    assert r.status_code == 200, f"Initial login failed: {r.text}"
    tok = r.json()["token"]
    # Sanity: JWT shape - 3 segments
    assert tok.count(".") == 2, "Token is not a JWT (expected 3 dot-separated parts)"
    return tok


# ---- /api/admin/login JWT shape ----
def test_admin_login_returns_jwt(s):
    r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
    assert r.status_code == 200
    body = r.json()
    assert "token" in body and "username" in body
    assert body["username"] == "admin"
    assert body["token"].count(".") == 2


# ---- /api/admin/verify ----
def test_verify_with_token(s, token):
    r = s.get(f"{API}/admin/verify", headers={"Authorization": f"Bearer {token}"}, timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert d["valid"] is True
    assert d["username"] == "admin"


def test_verify_without_token(s):
    r = s.get(f"{API}/admin/verify", timeout=15)
    assert r.status_code == 401


def test_verify_with_bad_token(s):
    r = s.get(f"{API}/admin/verify", headers={"Authorization": "Bearer abc.def.ghi"}, timeout=15)
    assert r.status_code == 401


# ---- /api/products/bulk ----
def test_bulk_no_auth(s):
    payload = {"products": [{"name": "x", "category": "Chargers", "price": 1, "image": "https://x/y.jpg"}]}
    r = s.post(f"{API}/products/bulk", json=payload, timeout=15)
    assert r.status_code == 401


def test_bulk_create_3_products(s, token):
    headers = {"Authorization": f"Bearer {token}"}
    items = [
        {"name": "TEST_BULK_A", "category": "Chargers", "price": 99, "image": "https://example.com/a.jpg", "description": "A", "is_new": True},
        {"name": "TEST_BULK_B", "category": "Earphones", "price": 199, "image": "https://example.com/b.jpg", "description": "B"},
        {"name": "TEST_BULK_C", "category": "Mobile Covers", "price": 299, "image": "https://example.com/c.jpg", "description": "C"},
    ]
    r = s.post(f"{API}/products/bulk", json={"products": items}, headers=headers, timeout=20)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["inserted"] == 3
    assert len(body["ids"]) == 3

    # Verify persistence
    r2 = s.get(f"{API}/products", timeout=15)
    names = {p["name"] for p in r2.json()}
    assert {"TEST_BULK_A", "TEST_BULK_B", "TEST_BULK_C"}.issubset(names)

    # Cleanup
    for pid in body["ids"]:
        s.delete(f"{API}/products/{pid}", headers=headers, timeout=15)


# ---- PUT endpoints auth ----
def test_put_product_no_auth(s, token):
    headers = {"Authorization": f"Bearer {token}"}
    # Create a product
    r = s.post(f"{API}/products", json={"name": "TEST_PUT_P", "category": "Chargers", "price": 10, "image": "https://x/y.jpg"}, headers=headers, timeout=15)
    pid = r.json()["id"]
    # No auth
    r2 = s.put(f"{API}/products/{pid}", json={"name": "x", "category": "Chargers", "price": 1, "image": "https://x/y.jpg"}, timeout=15)
    assert r2.status_code == 401
    # With auth -> update
    r3 = s.put(f"{API}/products/{pid}", json={"name": "TEST_PUT_P2", "category": "Chargers", "price": 20, "image": "https://x/y.jpg"}, headers=headers, timeout=15)
    assert r3.status_code == 200
    assert r3.json()["name"] == "TEST_PUT_P2"
    assert r3.json()["price"] == 20
    s.delete(f"{API}/products/{pid}", headers=headers, timeout=15)


def test_put_offer_no_auth(s, token):
    headers = {"Authorization": f"Bearer {token}"}
    r = s.post(f"{API}/offers", json={"title": "TEST_O", "discount": "10%", "description": "d", "expiry": "2026-12-31"}, headers=headers, timeout=15)
    oid = r.json()["id"]
    r2 = s.put(f"{API}/offers/{oid}", json={"title": "x", "discount": "10%", "description": "d", "expiry": "2026-12-31"}, timeout=15)
    assert r2.status_code == 401
    r3 = s.put(f"{API}/offers/{oid}", json={"title": "TEST_O2", "discount": "20%", "description": "d2", "expiry": "2026-12-31"}, headers=headers, timeout=15)
    assert r3.status_code == 200
    assert r3.json()["title"] == "TEST_O2"
    s.delete(f"{API}/offers/{oid}", headers=headers, timeout=15)


def test_put_gallery_no_auth(s, token):
    headers = {"Authorization": f"Bearer {token}"}
    r = s.post(f"{API}/gallery", json={"url": "https://x/y.jpg", "caption": "TEST_G"}, headers=headers, timeout=15)
    gid = r.json()["id"]
    r2 = s.put(f"{API}/gallery/{gid}", json={"url": "https://x/y2.jpg", "caption": "x"}, timeout=15)
    assert r2.status_code == 401
    r3 = s.put(f"{API}/gallery/{gid}", json={"url": "https://x/y3.jpg", "caption": "TEST_G2"}, headers=headers, timeout=15)
    assert r3.status_code == 200
    assert r3.json()["caption"] == "TEST_G2"
    assert r3.json()["url"] == "https://x/y3.jpg"
    s.delete(f"{API}/gallery/{gid}", headers=headers, timeout=15)


# ---- /api/admin/change-password ----
# Runs LAST in file alphabetically — but pytest order is definition order. We must ensure restore happens.
def test_change_password_full_flow(s, token):
    """Full flow: wrong current -> 401, short -> 400, valid -> 200,
    old pwd fails, new pwd succeeds, then restore back to admin123."""
    headers = {"Authorization": f"Bearer {token}"}

    # Wrong current password -> 401
    r1 = s.post(f"{API}/admin/change-password",
                json={"current_password": "wrongpass", "new_password": "newpass123"},
                headers=headers, timeout=15)
    assert r1.status_code == 401, f"Expected 401 for wrong current, got {r1.status_code}: {r1.text}"

    # New password too short (<6) -> 400
    r2 = s.post(f"{API}/admin/change-password",
                json={"current_password": "admin123", "new_password": "abc"},
                headers=headers, timeout=15)
    assert r2.status_code == 400, f"Expected 400 for short pwd, got {r2.status_code}: {r2.text}"

    # Valid change -> 200
    new_pwd = "newpass123"
    r3 = s.post(f"{API}/admin/change-password",
                json={"current_password": "admin123", "new_password": new_pwd},
                headers=headers, timeout=15)
    assert r3.status_code == 200, f"Change failed: {r3.text}"
    assert r3.json().get("success") is True

    try:
        # Old password fails
        r4 = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
        assert r4.status_code == 401, "Old password should no longer work"

        # New password succeeds
        r5 = s.post(f"{API}/admin/login", json={"username": "admin", "password": new_pwd}, timeout=15)
        assert r5.status_code == 200, f"New password login failed: {r5.text}"
        new_token = r5.json()["token"]
    finally:
        # RESTORE: change back to admin123 (use new token + new password as current)
        login_r = s.post(f"{API}/admin/login", json={"username": "admin", "password": new_pwd}, timeout=15)
        assert login_r.status_code == 200, "Cannot login to restore password! Manual fix needed."
        restore_token = login_r.json()["token"]
        rr = s.post(f"{API}/admin/change-password",
                    json={"current_password": new_pwd, "new_password": "admin123"},
                    headers={"Authorization": f"Bearer {restore_token}"},
                    timeout=15)
        assert rr.status_code == 200, f"FAILED TO RESTORE PASSWORD: {rr.text}"
        # Verify admin123 works again
        final_r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
        assert final_r.status_code == 200, "Password restoration verification failed!"
