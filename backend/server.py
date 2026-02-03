from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
import string
import random
import hashlib
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'super-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Bot patterns for detection
BOT_PATTERNS = [
    r'bot', r'spider', r'crawler', r'scraper', r'curl', r'wget', r'python-requests',
    r'java', r'php', r'ruby', r'perl', r'axios', r'node-fetch', r'go-http-client',
    r'headless', r'phantom', r'selenium', r'puppeteer', r'playwright'
]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ===================
# MODELS
# ===================

class UserCreate(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    created_at: str

class LinkCreate(BaseModel):
    original_url: str
    custom_code: Optional[str] = None
    title: Optional[str] = None

class LinkResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    short_code: str
    original_url: str
    title: Optional[str] = None
    clicks: int = 0
    unique_clicks: int = 0
    created_at: str
    is_active: bool = True

class ClickRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    link_id: str
    ip_hash: str
    user_agent: str
    referrer: Optional[str] = None
    country: Optional[str] = None
    device_type: str
    is_bot: bool
    timestamp: str

class RedirectInfo(BaseModel):
    original_url: str
    title: Optional[str] = None
    short_code: str

class StatsResponse(BaseModel):
    total_links: int
    total_clicks: int
    unique_visitors: int
    bot_clicks: int
    top_links: List[dict]
    clicks_by_day: List[dict]
    device_stats: dict

# ===================
# HELPER FUNCTIONS
# ===================

def generate_short_code(length: int = 6) -> str:
    """Generate a random short code"""
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))

def hash_ip(ip: str) -> str:
    """Hash IP address for privacy"""
    return hashlib.sha256(ip.encode()).hexdigest()[:16]

def detect_bot(user_agent: str) -> bool:
    """Detect if request is from a bot"""
    if not user_agent:
        return True
    ua_lower = user_agent.lower()
    for pattern in BOT_PATTERNS:
        if re.search(pattern, ua_lower):
            return True
    return False

def get_device_type(user_agent: str) -> str:
    """Detect device type from user agent"""
    if not user_agent:
        return "unknown"
    ua_lower = user_agent.lower()
    if 'mobile' in ua_lower or 'android' in ua_lower or 'iphone' in ua_lower:
        return "mobile"
    elif 'tablet' in ua_lower or 'ipad' in ua_lower:
        return "tablet"
    return "desktop"

def create_jwt_token(user_id: str) -> str:
    """Create JWT token for user"""
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        "sub": user_id,
        "exp": expiration.timestamp(),
        "iat": datetime.now(timezone.utc).timestamp()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> Optional[str]:
    """Verify JWT token and return user_id"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("sub")
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Dependency to get current authenticated user"""
    user_id = verify_jwt_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# Rate limiting storage (in-memory for simplicity)
rate_limit_store = {}

async def check_rate_limit(ip: str, limit: int = 30, window: int = 60) -> bool:
    """Check if IP is rate limited (30 requests per minute)"""
    now = datetime.now(timezone.utc).timestamp()
    ip_hash = hash_ip(ip)
    
    if ip_hash in rate_limit_store:
        requests = rate_limit_store[ip_hash]
        # Remove old requests
        requests = [r for r in requests if now - r < window]
        rate_limit_store[ip_hash] = requests
        
        if len(requests) >= limit:
            return False
        
        requests.append(now)
        rate_limit_store[ip_hash] = requests
    else:
        rate_limit_store[ip_hash] = [now]
    
    return True

# ===================
# AUTH ROUTES
# ===================

@api_router.post("/auth/register", response_model=dict)
async def register(user: UserCreate):
    """Register a new admin user"""
    # Check if user exists
    existing = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_password = pwd_context.hash(user.password)
    
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hashed_password,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_jwt_token(user_id)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user.email
        }
    }

@api_router.post("/auth/login", response_model=dict)
async def login(user: UserLogin):
    """Login an admin user"""
    db_user = await db.users.find_one({"email": user.email}, {"_id": 0})
    
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not pwd_context.verify(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(db_user["id"])
    
    return {
        "token": token,
        "user": {
            "id": db_user["id"],
            "email": db_user["email"]
        }
    }

@api_router.get("/auth/me", response_model=dict)
async def get_me(user: dict = Depends(get_current_user)):
    """Get current user info"""
    return {
        "id": user["id"],
        "email": user["email"],
        "created_at": user["created_at"]
    }

# ===================
# LINK ROUTES
# ===================

@api_router.post("/links", response_model=LinkResponse)
async def create_link(link: LinkCreate, user: dict = Depends(get_current_user)):
    """Create a new short link"""
    # Generate or validate short code
    short_code = link.custom_code if link.custom_code else generate_short_code()
    
    # Check if code exists
    existing = await db.links.find_one({"short_code": short_code}, {"_id": 0})
    if existing:
        if link.custom_code:
            raise HTTPException(status_code=400, detail="Custom code already in use")
        # Regenerate
        short_code = generate_short_code(8)
    
    link_id = str(uuid.uuid4())
    link_doc = {
        "id": link_id,
        "short_code": short_code,
        "original_url": link.original_url,
        "title": link.title or link.original_url[:50],
        "user_id": user["id"],
        "clicks": 0,
        "unique_clicks": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "is_active": True
    }
    
    await db.links.insert_one(link_doc)
    
    return LinkResponse(**link_doc)

@api_router.get("/links", response_model=List[LinkResponse])
async def get_links(user: dict = Depends(get_current_user)):
    """Get all links for current user"""
    links = await db.links.find(
        {"user_id": user["id"]}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    return [LinkResponse(**link) for link in links]

@api_router.get("/links/{link_id}", response_model=LinkResponse)
async def get_link(link_id: str, user: dict = Depends(get_current_user)):
    """Get a specific link"""
    link = await db.links.find_one(
        {"id": link_id, "user_id": user["id"]}, 
        {"_id": 0}
    )
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    return LinkResponse(**link)

@api_router.delete("/links/{link_id}")
async def delete_link(link_id: str, user: dict = Depends(get_current_user)):
    """Delete a link"""
    result = await db.links.delete_one({"id": link_id, "user_id": user["id"]})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Link not found")
    
    # Also delete associated clicks
    await db.clicks.delete_many({"link_id": link_id})
    
    return {"message": "Link deleted successfully"}

@api_router.patch("/links/{link_id}/toggle")
async def toggle_link(link_id: str, user: dict = Depends(get_current_user)):
    """Toggle link active status"""
    link = await db.links.find_one({"id": link_id, "user_id": user["id"]}, {"_id": 0})
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    new_status = not link.get("is_active", True)
    await db.links.update_one(
        {"id": link_id},
        {"$set": {"is_active": new_status}}
    )
    
    return {"is_active": new_status}

# ===================
# REDIRECT ROUTES (Public)
# ===================

@api_router.get("/r/{short_code}", response_model=RedirectInfo)
async def get_redirect_info(short_code: str, request: Request):
    """Get redirect information for countdown page"""
    link = await db.links.find_one({"short_code": short_code}, {"_id": 0})
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    if not link.get("is_active", True):
        raise HTTPException(status_code=410, detail="Link is no longer active")
    
    return RedirectInfo(
        original_url=link["original_url"],
        title=link.get("title"),
        short_code=short_code
    )

@api_router.post("/r/{short_code}/click")
async def record_click(
    short_code: str, 
    request: Request,
    user_agent: Optional[str] = Header(None),
    referer: Optional[str] = Header(None)
):
    """Record a click for analytics"""
    # Get client IP
    forwarded = request.headers.get("x-forwarded-for")
    client_ip = forwarded.split(",")[0] if forwarded else request.client.host
    
    # Rate limiting check
    if not await check_rate_limit(client_ip):
        raise HTTPException(status_code=429, detail="Too many requests")
    
    link = await db.links.find_one({"short_code": short_code}, {"_id": 0})
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    ip_hash = hash_ip(client_ip)
    is_bot = detect_bot(user_agent or "")
    device_type = get_device_type(user_agent or "")
    
    # Check if unique visitor
    existing_click = await db.clicks.find_one({
        "link_id": link["id"],
        "ip_hash": ip_hash
    }, {"_id": 0})
    
    is_unique = existing_click is None
    
    # Create click record
    click_id = str(uuid.uuid4())
    click_doc = {
        "id": click_id,
        "link_id": link["id"],
        "ip_hash": ip_hash,
        "user_agent": (user_agent or "")[:500],
        "referrer": referer[:500] if referer else None,
        "device_type": device_type,
        "is_bot": is_bot,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    
    await db.clicks.insert_one(click_doc)
    
    # Update link stats
    update_fields = {"$inc": {"clicks": 1}}
    if is_unique:
        update_fields["$inc"]["unique_clicks"] = 1
    
    await db.links.update_one(
        {"id": link["id"]},
        update_fields
    )
    
    return {
        "recorded": True,
        "is_bot": is_bot,
        "device": device_type
    }

# ===================
# ANALYTICS ROUTES
# ===================

@api_router.get("/stats", response_model=StatsResponse)
async def get_stats(user: dict = Depends(get_current_user)):
    """Get overall statistics for user"""
    # Get user's links
    user_links = await db.links.find(
        {"user_id": user["id"]}, 
        {"_id": 0}
    ).to_list(1000)
    
    link_ids = [l["id"] for l in user_links]
    
    # Get clicks for user's links
    all_clicks = await db.clicks.find(
        {"link_id": {"$in": link_ids}},
        {"_id": 0}
    ).to_list(100000)
    
    # Calculate stats
    total_clicks = len(all_clicks)
    unique_ips = len(set(c["ip_hash"] for c in all_clicks))
    bot_clicks = len([c for c in all_clicks if c.get("is_bot")])
    
    # Device stats
    device_stats = {"mobile": 0, "desktop": 0, "tablet": 0, "unknown": 0}
    for click in all_clicks:
        device = click.get("device_type", "unknown")
        device_stats[device] = device_stats.get(device, 0) + 1
    
    # Top links
    top_links = sorted(user_links, key=lambda x: x.get("clicks", 0), reverse=True)[:5]
    top_links_data = [
        {"short_code": l["short_code"], "title": l.get("title", ""), "clicks": l.get("clicks", 0)}
        for l in top_links
    ]
    
    # Clicks by day (last 7 days)
    now = datetime.now(timezone.utc)
    clicks_by_day = []
    for i in range(7):
        day = now - timedelta(days=i)
        day_str = day.strftime("%Y-%m-%d")
        day_clicks = len([
            c for c in all_clicks 
            if c.get("timestamp", "").startswith(day_str)
        ])
        clicks_by_day.append({"date": day_str, "clicks": day_clicks})
    
    clicks_by_day.reverse()
    
    return StatsResponse(
        total_links=len(user_links),
        total_clicks=total_clicks,
        unique_visitors=unique_ips,
        bot_clicks=bot_clicks,
        top_links=top_links_data,
        clicks_by_day=clicks_by_day,
        device_stats=device_stats
    )

@api_router.get("/links/{link_id}/clicks", response_model=List[ClickRecord])
async def get_link_clicks(link_id: str, user: dict = Depends(get_current_user)):
    """Get click records for a specific link"""
    # Verify link belongs to user
    link = await db.links.find_one({"id": link_id, "user_id": user["id"]}, {"_id": 0})
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    clicks = await db.clicks.find(
        {"link_id": link_id},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(500)
    
    return [ClickRecord(**c) for c in clicks]

# ===================
# HEALTH CHECK
# ===================

@api_router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router and add middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
