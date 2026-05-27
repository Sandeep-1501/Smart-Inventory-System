from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

# Load environment variables from .env file FIRST
from dotenv import load_dotenv
load_dotenv()

from routes.auth import router as auth_router
from routes.products import router as products_router
from routes.sales import router as sales_router
from routes.dashboard import router as dashboard_router
from routes.reports import router as reports_router
from routes.chat import router as chat_router
from routes.stripe_checkout import router as stripe_router
from database.connection import connect_to_mongo, close_mongo_connection
from decouple import config

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Lifespan event handler
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(lifespan=lifespan)

# Parse ALLOWED_ORIGINS from env if available
allowed_origins_env = os.getenv("ALLOWED_ORIGINS")
if allowed_origins_env:
    allow_origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]
else:
    allow_origins = ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"]

# CORS middleware to allow frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(products_router, prefix="/products", tags=["Products"])
app.include_router(sales_router, prefix="/sales", tags=["Sales"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(reports_router, prefix="/reports", tags=["Reports"])
app.include_router(chat_router, prefix="/chat", tags=["Chat"])
app.include_router(stripe_router, prefix="/stripe", tags=["Stripe"])

# Root endpoint
@app.get("/")
async def root():
    return {"message": "Inventra API - Multi-Store Inventory Management", "version": "2.0.0"}

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    try:
        from database.connection import get_database
        db = get_database()
        await db.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}

if __name__ == "__main__":
    import uvicorn
    host = config('HOST', default='0.0.0.0')
    port = config('PORT', default=8000, cast=int)
    uvicorn.run(app, host=host, port=port)