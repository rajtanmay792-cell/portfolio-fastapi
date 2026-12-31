import hashlib, os, secrets, time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

import uvicorn
from bson import ObjectId
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import APIKeyHeader
from fastapi.staticfiles import StaticFiles

from .database import URI, db
from .models import ContactIn, Count, Project, ProjectIn
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not URI:
        print("No MONGODB_URI: using a temporary demo database.")
        await seed()
    yield


app = FastAPI(title="Portfolio API", lifespan=lifespan)
origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

hits: dict[str, list[float]] = {}
TRACK_FIELD = {"likes": "liked_by", "views": "viewed_by"}


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def is_admin(request: Request) -> bool:
    real = os.getenv("ADMIN_KEY", "")
    key = request.headers.get("X-Admin-Key") or ""
    return len(real) >= 12 and secrets.compare_digest(key.encode(), real.encode())


def visitor_hash(request: Request) -> str:
    salt = os.getenv("ADMIN_KEY", "portfolio-salt")
    return hashlib.sha256(f"{client_ip(request)}:{salt}".encode()).hexdigest()


def limit(name: str, most: int, seconds: int = 900):
    def check(request: Request):
        if is_admin(request):
            return
        key, now = f"{name}:{client_ip(request)}", time.time()
        recent = [t for t in hits.get(key, []) if now - t < seconds]
        if len(recent) >= most:
            raise HTTPException(429, "Too many requests. Try again later.")
        hits[key] = recent + [now]
    return Depends(check)


admin_header = APIKeyHeader(name="X-Admin-Key", auto_error=False)


def admin(key: str | None = Depends(admin_header)):
    real = os.getenv("ADMIN_KEY", "")
    if len(real) < 12 or not secrets.compare_digest((key or "").encode(), real.encode()):
        raise HTTPException(401, "Wrong or missing admin key")


def out(doc: dict) -> dict:
    return {**doc, "id": str(doc["_id"])}


@app.get("/api/health")
async def health():
    await db.projects.count_documents({}, limit=1)
    return {"status": "ok", "database": "mongodb" if URI else "temporary"}


@app.get("/api/projects", response_model=list[Project])
async def projects():
    docs = await db.projects.find({"featured": {"$ne": False}}).sort("order", 1).to_list(100)
    return [out({"category": "Full stack", **d}) for d in docs]


@app.post(
    "/api/projects",
    response_model=Project,
    status_code=201,
    dependencies=[limit("admin", 20), Depends(admin)],
)
async def add_project(project: ProjectIn):
    doc = {**project.model_dump(mode="json"), "likes": 0, "views": 0}
    doc["_id"] = (await db.projects.insert_one(doc)).inserted_id
    return out(doc)


async def bump(project_id: str, field: str, request: Request) -> Count:
    if not ObjectId.is_valid(project_id):
        raise HTTPException(404, "Project not found")
    oid = ObjectId(project_id)

    # Admin: unlimited likes and views
    if is_admin(request):
        doc = await db.projects.find_one_and_update(
            {"_id": oid}, {"$inc": {field: 1}}, return_document=True
        )
        if not doc:
            raise HTTPException(404, "Project not found")
        return Count(count=doc[field])

    # Visitor: counted once per project
    vhash = visitor_hash(request)
    tracker = TRACK_FIELD[field]
    doc = await db.projects.find_one_and_update(
        {"_id": oid, tracker: {"$ne": vhash}},
        {"$inc": {field: 1}, "$addToSet": {tracker: vhash}},
        return_document=True,
    )
    if not doc:
        doc = await db.projects.find_one({"_id": oid})
        if not doc:
            raise HTTPException(404, "Project not found")
    return Count(count=doc[field])


@app.post("/api/projects/{project_id}/like", dependencies=[limit("like", 30)])
async def like(project_id: str, request: Request) -> Count:
    return await bump(project_id, "likes", request)


@app.post("/api/projects/{project_id}/view", dependencies=[limit("view", 100)])
async def view(project_id: str, request: Request) -> Count:
    return await bump(project_id, "views", request)


@app.get("/api/skills")
async def skills() -> list[str]:
    return [d["name"] for d in await db.skills.find().sort("order", 1).to_list(50)]


@app.post("/api/contact", status_code=201, dependencies=[limit("contact", 5)])
async def contact(message: ContactIn):
    await db.messages.insert_one({**message.model_dump(), "created_at": datetime.now(timezone.utc)})
    return {"ok": True}


@app.post("/api/visit", dependencies=[limit("visit", 60)])
async def visit(request: Request) -> Count:
    # Admin: unlimited site visits
    if is_admin(request):
        doc = await db.analytics.find_one_and_update(
            {"_id": "visits"}, {"$inc": {"count": 1}}, upsert=True, return_document=True
        )
        return Count(count=doc["count"])

    # Visitor: counted once
    vhash = visitor_hash(request)
    await db.analytics.update_one(
        {"_id": "visits"}, {"$setOnInsert": {"count": 0, "visited_by": []}}, upsert=True
    )
    doc = await db.analytics.find_one_and_update(
        {"_id": "visits", "visited_by": {"$ne": vhash}},
        {"$inc": {"count": 1}, "$addToSet": {"visited_by": vhash}},
        return_document=True,
    )
    if not doc:
        doc = await db.analytics.find_one({"_id": "visits"})
    return Count(count=doc["count"])


app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "frontend", html=True))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))