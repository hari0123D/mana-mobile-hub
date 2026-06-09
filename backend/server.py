from fastapi import FastAPI, APIRouter, HTTPException, Header, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')
JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
JWT_ALG = "HS256"
JWT_TTL_HOURS = 24 * 30  # 30 days

app = FastAPI(title="Mana Mobile Hub API")
api_router = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_jwt(username: str) -> str:
    payload = {
        "sub": username,
        "type": "admin",
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_TTL_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


# ===================== MODELS =====================
class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    price: float
    image: str
    description: str = ""
    available: bool = True
    is_new: bool = False
    created_at: str = Field(default_factory=now_iso)


class ProductCreate(BaseModel):
    name: str
    category: str
    price: float
    image: str
    description: str = ""
    available: bool = True
    is_new: bool = False


class ProductBulk(BaseModel):
    products: List[ProductCreate]


class Offer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    discount: str
    description: str
    expiry: str
    image: str = ""
    created_at: str = Field(default_factory=now_iso)


class OfferCreate(BaseModel):
    title: str
    discount: str
    description: str
    expiry: str
    image: str = ""


class Review(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    rating: int
    text: str
    date: str = Field(default_factory=now_iso)


class ReviewCreate(BaseModel):
    name: str
    rating: int
    text: str


class GalleryImage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    caption: str = ""
    created_at: str = Field(default_factory=now_iso)


class GalleryCreate(BaseModel):
    url: str
    caption: str = ""


class LoginRequest(BaseModel):
    username: str
    password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


# ===================== AUTH =====================
async def verify_admin(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("type") != "admin":
            raise HTTPException(status_code=401, detail="Invalid token type")
        username = payload.get("sub")
        admin_doc = await db.admins.find_one({"username": username})
        if not admin_doc:
            raise HTTPException(status_code=401, detail="Admin not found")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


@api_router.post("/admin/login")
async def admin_login(req: LoginRequest):
    admin_doc = await db.admins.find_one({"username": req.username})
    if not admin_doc or not verify_password(req.password, admin_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_jwt(req.username)
    return {"token": token, "username": req.username}


@api_router.get("/admin/verify")
async def admin_verify(username: str = Depends(verify_admin)):
    return {"valid": True, "username": username}


@api_router.post("/admin/change-password")
async def change_password(req: ChangePasswordRequest, username: str = Depends(verify_admin)):
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
    admin_doc = await db.admins.find_one({"username": username})
    if not admin_doc or not verify_password(req.current_password, admin_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    new_hash = hash_password(req.new_password)
    await db.admins.update_one({"username": username}, {"$set": {"password_hash": new_hash, "updated_at": now_iso()}})
    return {"success": True, "message": "Password updated successfully"}


# ===================== PRODUCTS =====================
@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if category and category.lower() != "all":
        query["category"] = category
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    docs = await db.products.find(query, {"_id": 0}).to_list(2000)
    return docs


@api_router.post("/products", response_model=Product)
async def create_product(p: ProductCreate, _: str = Depends(verify_admin)):
    obj = Product(**p.model_dump())
    await db.products.insert_one(obj.model_dump())
    return obj


@api_router.post("/products/bulk")
async def create_products_bulk(payload: ProductBulk, _: str = Depends(verify_admin)):
    if not payload.products:
        raise HTTPException(status_code=400, detail="No products provided")
    if len(payload.products) > 500:
        raise HTTPException(status_code=400, detail="Max 500 products per upload")
    objs = [Product(**p.model_dump()) for p in payload.products]
    docs = [o.model_dump() for o in objs]
    await db.products.insert_many(docs)
    return {"inserted": len(objs), "ids": [o.id for o in objs]}


@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, p: ProductCreate, _: str = Depends(verify_admin)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    update = p.model_dump()
    await db.products.update_one({"id": product_id}, {"$set": update})
    existing.update(update)
    return existing


@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, _: str = Depends(verify_admin)):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}


# ===================== OFFERS =====================
@api_router.get("/offers", response_model=List[Offer])
async def get_offers():
    return await db.offers.find({}, {"_id": 0}).to_list(1000)


@api_router.post("/offers", response_model=Offer)
async def create_offer(o: OfferCreate, _: str = Depends(verify_admin)):
    obj = Offer(**o.model_dump())
    await db.offers.insert_one(obj.model_dump())
    return obj


@api_router.put("/offers/{offer_id}", response_model=Offer)
async def update_offer(offer_id: str, o: OfferCreate, _: str = Depends(verify_admin)):
    existing = await db.offers.find_one({"id": offer_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Not found")
    update = o.model_dump()
    await db.offers.update_one({"id": offer_id}, {"$set": update})
    existing.update(update)
    return existing


@api_router.delete("/offers/{offer_id}")
async def delete_offer(offer_id: str, _: str = Depends(verify_admin)):
    res = await db.offers.delete_one({"id": offer_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}


# ===================== REVIEWS =====================
@api_router.get("/reviews", response_model=List[Review])
async def get_reviews():
    return await db.reviews.find({}, {"_id": 0}).to_list(1000)


@api_router.post("/reviews", response_model=Review)
async def create_review(r: ReviewCreate):
    obj = Review(**r.model_dump())
    await db.reviews.insert_one(obj.model_dump())
    return obj


@api_router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, _: str = Depends(verify_admin)):
    res = await db.reviews.delete_one({"id": review_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}


# ===================== GALLERY =====================
@api_router.get("/gallery", response_model=List[GalleryImage])
async def get_gallery():
    return await db.gallery.find({}, {"_id": 0}).to_list(1000)


@api_router.post("/gallery", response_model=GalleryImage)
async def add_gallery(g: GalleryCreate, _: str = Depends(verify_admin)):
    obj = GalleryImage(**g.model_dump())
    await db.gallery.insert_one(obj.model_dump())
    return obj


@api_router.put("/gallery/{image_id}", response_model=GalleryImage)
async def update_gallery(image_id: str, g: GalleryCreate, _: str = Depends(verify_admin)):
    existing = await db.gallery.find_one({"id": image_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Not found")
    update = g.model_dump()
    await db.gallery.update_one({"id": image_id}, {"$set": update})
    existing.update(update)
    return existing


@api_router.delete("/gallery/{image_id}")
async def delete_gallery(image_id: str, _: str = Depends(verify_admin)):
    res = await db.gallery.delete_one({"id": image_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}


@api_router.get("/")
async def root():
    return {"name": "Mana Mobile Hub API", "status": "ok"}


# ===================== SEED DATA =====================
SEED_PRODUCTS = [
    {"name": "Premium Tempered Glass", "category": "Tempered Glass", "price": 199, "image": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600", "description": "9H hardness, full-screen coverage tempered glass.", "is_new": True},
    {"name": "Silicone Mobile Cover", "category": "Mobile Covers", "price": 249, "image": "https://images.unsplash.com/photo-1623393884989-cb3663e431c5?w=600", "description": "Soft silicone case with shock absorption.", "is_new": False},
    {"name": "Fast Charger 25W", "category": "Chargers", "price": 599, "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600", "description": "PD 25W super-fast charger.", "is_new": True},
    {"name": "Type-C Data Cable", "category": "Data Cables", "price": 149, "image": "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600", "description": "Braided Type-C cable, 1m.", "is_new": False},
    {"name": "Wired Earphones", "category": "Earphones", "price": 299, "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600", "description": "HD sound earphones with mic.", "is_new": False},
    {"name": "Wireless Neckband", "category": "Neckbands", "price": 899, "image": "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600", "description": "12hrs playback, magnetic earbuds.", "is_new": True},
    {"name": "Portable Bluetooth Speaker", "category": "Bluetooth Speakers", "price": 1299, "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600", "description": "Punchy bass, 10W wireless speaker.", "is_new": False},
    {"name": "Smart Watch Pro", "category": "Smart Watches", "price": 1999, "image": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600", "description": "Bluetooth calling, fitness tracker.", "is_new": True},
    {"name": "10000mAh Power Bank", "category": "Power Banks", "price": 999, "image": "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600", "description": "Dual USB output, fast-charge support.", "is_new": False},
    {"name": "Custom Mobile Skin", "category": "Mobile Skins", "price": 399, "image": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600", "description": "Personalized 3D printed back skin.", "is_new": True},
    {"name": "Keypad Mobile Classic", "category": "Keypad Mobiles", "price": 1499, "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600", "description": "Reliable dual-SIM keypad phone with torch.", "is_new": False},
    {"name": "Designer Custom Cover", "category": "Custom Mobile Covers", "price": 449, "image": "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600", "description": "Upload your photo to print on cover.", "is_new": True},
]

SEED_OFFERS = [
    {"title": "Tempered Glass + Cover Combo", "discount": "30% OFF", "description": "Get both for the price of one. Premium quality.", "expiry": "2026-12-31", "image": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800"},
    {"title": "Charger + Cable Bundle", "discount": "FLAT ₹200 OFF", "description": "25W charger and Type-C cable bundle.", "expiry": "2026-06-30", "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800"},
    {"title": "Bluetooth Speaker Sale", "discount": "UP TO 40% OFF", "description": "Wireless speakers starting at ₹799.", "expiry": "2026-04-30", "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800"},
]

SEED_REVIEWS = [
    {"name": "Ravi Kumar", "rating": 5, "text": "Best mobile accessories shop in town. Got my screen replaced quickly and at a great price.", "date": "2026-01-15T10:00:00Z"},
    {"name": "Anitha Reddy", "rating": 5, "text": "Custom cover for my daughter looked amazing. Highly recommended!", "date": "2026-01-22T10:00:00Z"},
    {"name": "Suresh Babu", "rating": 4, "text": "Friendly service and genuine products. Will visit again.", "date": "2026-02-01T10:00:00Z"},
    {"name": "Priya Sharma", "rating": 5, "text": "Repaired my phone's display in under 2 hours. Excellent work!", "date": "2026-02-05T10:00:00Z"},
]

SEED_GALLERY = [
    {"url": "https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/yr73oz8x_IMG_20260606_135044.jpg", "caption": "Mana Mobile Hub — Shop Front"},
    {"url": "https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/i32fce7s_IMG_20260513_084029.png", "caption": "Fast Repair · Best Prices · Trusted Services"},
    {"url": "https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/p0tuilfu_Screenshot_20260512_161918.jpg", "caption": "Mana Mobile Hub — Brand"},
    {"url": "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800", "caption": "Mobile covers display"},
    {"url": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800", "caption": "Tempered glass installation"},
    {"url": "https://images.unsplash.com/photo-1550041473-d296a3a8a18a?w=800", "caption": "Expert mobile repair service"},
    {"url": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800", "caption": "Smart watch collection"},
    {"url": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800", "caption": "Bluetooth speakers showcase"},
]


async def seed_admin():
    """Idempotently seed admin from env. If admin doesn't exist, create with bcrypt-hashed env password."""
    existing = await db.admins.find_one({"username": ADMIN_USERNAME})
    if existing is None:
        await db.admins.insert_one({
            "username": ADMIN_USERNAME,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "created_at": now_iso(),
        })
        logging.info(f"Seeded admin user: {ADMIN_USERNAME}")


@app.on_event("startup")
async def on_startup():
    await seed_admin()
    if await db.products.count_documents({}) == 0:
        for p in SEED_PRODUCTS:
            await db.products.insert_one(Product(**p).model_dump())
    if await db.offers.count_documents({}) == 0:
        for o in SEED_OFFERS:
            await db.offers.insert_one(Offer(**o).model_dump())
    if await db.reviews.count_documents({}) == 0:
        for r in SEED_REVIEWS:
            await db.reviews.insert_one(Review(**r).model_dump())
    if await db.gallery.count_documents({}) == 0:
        for g in SEED_GALLERY:
            await db.gallery.insert_one(GalleryImage(**g).model_dump())


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
