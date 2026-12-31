# Portfolio: FastAPI + MongoDB (Python 3.12)

    python3 -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env             # then fill in .env
    python -m backend.seed           # once, only with a real MONGODB_URI
    python -m backend.main

Site: http://localhost:8000  |  API docs: http://localhost:8000/docs

Add a project: open /docs, click Authorize, paste your ADMIN_KEY, then use POST /api/projects.

Render: build `pip install -r requirements.txt`, start
`uvicorn backend.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips="*"`
and set MONGODB_URI, ADMIN_KEY and PYTHON_VERSION=3.12.8.
