from sqlalchemy import text

from database import Base, engine, SessionLocal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import auth, chat, dashboard
from routes import admin as admin_router

# Create all tables
Base.metadata.create_all(bind=engine)


def _run_migrations():
    """Add new columns to existing tables (SQLite doesn't auto-migrate)."""
    with engine.connect() as conn:
        new_cols = [
            ("triage_assessments", "reviewed_at",      "TEXT"),
            ("triage_assessments", "reviewed_by_id",   "INTEGER"),
            ("triage_assessments", "appointment_date", "TEXT"),
            ("triage_assessments", "appointment_notes","TEXT DEFAULT ''"),
        ]
        for table, col, col_type in new_cols:
            try:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))
            except Exception:
                pass
        conn.commit()


def _seed_default_staff():
    """Create default admin + receptionist if not present."""
    from models import Staff
    from routes.auth import hash_password

    db = SessionLocal()
    try:
        if not db.query(Staff).filter(Staff.username == "admin").first():
            db.add(Staff(
                name="Administrator",
                username="admin",
                email="admin@meditriage.ai",
                password_hash=hash_password("Admin@123"),
                role="admin",
            ))

        if not db.query(Staff).filter(Staff.username == "receptionist").first():
            db.add(Staff(
                name="Default Receptionist",
                username="receptionist",
                email="receptionist@meditriage.ai",
                password_hash=hash_password("Recept@123"),
                role="receptionist",
            ))

        db.commit()
    finally:
        db.close()


_run_migrations()
_seed_default_staff()

app = FastAPI(
    title="AI Medical Triage System",
    description="Gemini-powered medical triage API",
    version="2.0.0",
)

import os as _os

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://meditriage-1.onrender.com",
]
# Allow additional frontend URL via env var
_frontend_url = _os.getenv("FRONTEND_URL", "")
if _frontend_url and _frontend_url not in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS.append(_frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(dashboard.router)
app.include_router(admin_router.router)


@app.get("/")
def root():
    return {"message": "AI Medical Triage System API v2", "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
