import asyncio
from .database import URI, db

PROJECTS = [
    {"title": "This portfolio", "category": "Full stack", "order": 1,
     "description": "A FastAPI and MongoDB site with a contact form, like and view counters, a protected admin route and a canvas interface.",
     "tech": ["Python", "FastAPI", "MongoDB", "JavaScript"]},
    {"title": "Sample: task board", "category": "Front end", "order": 2,
     "description": "Sample entry, not a real project. Replace it with your own work.", "tech": ["HTML", "CSS", "JavaScript"]},
    {"title": "Sample: notes API", "category": "Back end", "order": 3,
     "description": "Sample entry, not a real project. Replace it with your own work.", "tech": ["Python", "MongoDB"]},
]
SKILLS = ["HTML", "CSS", "JavaScript", "Python", "FastAPI", "MongoDB"]

async def seed():
    """Fills only empty collections, so your data is never overwritten."""
    if not await db.projects.count_documents({}):
        await db.projects.insert_many([{**p, "featured": True, "likes": 0, "views": 0} for p in PROJECTS])
    if not await db.skills.count_documents({}):
        await db.skills.insert_many([{"name": s, "order": i} for i, s in enumerate(SKILLS)])

if __name__ == "__main__":
    if not URI:
        raise SystemExit("Set MONGODB_URI in .env first.")
    asyncio.run(seed())
    print("Seed complete.")
