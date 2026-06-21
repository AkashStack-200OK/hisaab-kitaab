from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routes import contacts, transactions, dashboard

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Hisaab-Kitaab API",
    description="Personal relationship-based money management",
    version="1.0.0",
)

# CORS — allow the frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(contacts.router)
app.include_router(transactions.router)
app.include_router(dashboard.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "hisaab-kitaab"}