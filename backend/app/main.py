from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.v1 import api_router
from .core.config import settings
from .core.database import init_db, seed_demo_accounts


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed_demo_accounts()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="A ChatGPT Wrapper MicroSaaS API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}
