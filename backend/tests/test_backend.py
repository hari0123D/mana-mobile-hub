"""Backend API tests for Mana Mobile Hub."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://mobile-repair-hub-94.preview.emergentagent.com').rstrip('/')
# Read from frontend .env explicitly to match user-facing URL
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
def admin_token(s):
    r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


# ---------- Root ----------
def test_root(s):
    r = s.get(f"{API}/", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "ok"
    assert "Mana Mobile Hub" in d["name"]


# ---------- Products ----------
def test_products_list(s):
    r = s.get(f"{API}/products", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) >= 12


def test_products_category_filter(s):
    r = s.get(f"{API}/products", params={"category": "Tempered Glass"}, timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    for p in data:
        assert p["category"] == "Tempered Glass"


def test_products_search(s):
    r = s.get(f"{API}/products", params={"search": "charger"}, timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert any("charger" in p["name"].lower() for p in data)


def test_offers_list(s):
    r = s.get(f"{API}/offers", timeout=15)
    assert r.status_code == 200
    assert len(r.json()) >= 3


def test_reviews_list(s):
    r = s.get(f"{API}/reviews", timeout=15)
    assert r.status_code == 200
    assert len(r.json()) >= 4


def test_gallery_list(s):
    r = s.get(f"{API}/gallery", timeout=15)
    assert r.status_code == 200
    assert len(r.json()) >= 8


# ---------- Auth ----------
def test_admin_login_success(s):
    r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "admin123"}, timeout=15)
    assert r.status_code == 200
    assert "token" in r.json()


def test_admin_login_invalid(s):
    r = s.post(f"{API}/admin/login", json={"username": "admin", "password": "wrong"}, timeout=15)
    assert r.status_code == 401


def test_products_post_no_auth(s):
    r = s.post(f"{API}/products", json={"name": "x", "category": "x", "price": 1, "image": "x"}, timeout=15)
    assert r.status_code == 401


# ---------- Admin CRUD ----------
def test_product_crud_with_auth(s, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    payload = {"name": "TEST_Product", "category": "TEST", "price": 10.5, "image": "https://x/y.jpg", "description": "t", "is_new": True}
    r = s.post(f"{API}/products", json=payload, headers=headers, timeout=15)
    assert r.status_code == 200, r.text
    pid = r.json()["id"]
    assert r.json()["name"] == "TEST_Product"

    # GET verify persistence
    r2 = s.get(f"{API}/products", timeout=15)
    assert any(p["id"] == pid for p in r2.json())

    # PUT
    payload["price"] = 99.0
    r3 = s.put(f"{API}/products/{pid}", json=payload, headers=headers, timeout=15)
    assert r3.status_code == 200
    assert r3.json()["price"] == 99.0

    # DELETE
    r4 = s.delete(f"{API}/products/{pid}", headers=headers, timeout=15)
    assert r4.status_code == 200
    assert r4.json()["deleted"] is True


def test_review_create_public(s):
    r = s.post(f"{API}/reviews", json={"name": "TEST_User", "rating": 5, "text": "Great"}, timeout=15)
    assert r.status_code == 200
    assert r.json()["name"] == "TEST_User"


def test_offers_auth_required(s, admin_token):
    # POST without auth -> 401
    r = s.post(f"{API}/offers", json={"title": "t", "discount": "10%", "description": "d", "expiry": "2026-12-31"}, timeout=15)
    assert r.status_code == 401
    # POST with auth -> success
    headers = {"Authorization": f"Bearer {admin_token}"}
    r2 = s.post(f"{API}/offers", json={"title": "TEST_Offer", "discount": "10%", "description": "d", "expiry": "2026-12-31"}, headers=headers, timeout=15)
    assert r2.status_code == 200
    oid = r2.json()["id"]
    # DELETE without auth -> 401
    r3 = s.delete(f"{API}/offers/{oid}", timeout=15)
    assert r3.status_code == 401
    # DELETE with auth -> 200
    r4 = s.delete(f"{API}/offers/{oid}", headers=headers, timeout=15)
    assert r4.status_code == 200


def test_gallery_auth_required(s, admin_token):
    r = s.post(f"{API}/gallery", json={"url": "https://x/y.jpg", "caption": "t"}, timeout=15)
    assert r.status_code == 401
    headers = {"Authorization": f"Bearer {admin_token}"}
    r2 = s.post(f"{API}/gallery", json={"url": "https://x/y.jpg", "caption": "TEST_Gal"}, headers=headers, timeout=15)
    assert r2.status_code == 200
    gid = r2.json()["id"]
    r3 = s.delete(f"{API}/gallery/{gid}", headers=headers, timeout=15)
    assert r3.status_code == 200
