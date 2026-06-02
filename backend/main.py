from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routes import auth, chat, dashboard

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Medical Triage System",
    description="Gemini-powered medical triage API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"message": "AI Medical Triage System API", "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
