import os
from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()
URI = os.getenv("MONGODB_URI", "").strip()

if URI:
    client = AsyncMongoClient(URI, serverSelectionTimeoutMS=8000)
else:  # temporary demo database: data is lost when the server stops
    from mongomock_motor import AsyncMongoMockClient
    client = AsyncMongoMockClient()

db = client["portfolio"]
