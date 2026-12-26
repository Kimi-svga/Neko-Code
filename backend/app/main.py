from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from starlette.middleware.sessions import SessionMiddleware
from app.config import settings
from app.routers import auth, github, native_auth

app = FastAPI(title="Neko Code API", version="0.1.0")

is_https = settings.app_url.startswith("https://")

app.add_middleware(
    SessionMiddleware,
    secret_key=settings.secret_key,
    same_site="none" if is_https else "lax",
    https_only=is_https,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(github.router)
app.include_router(native_auth.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "neko-code-api"}


STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

if STATIC_DIR.exists():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    async def spa_fallback(full_path: str):
        if full_path.startswith(("api/", "auth/", "health")):
            return {"detail": "Not found"}
        candidate = STATIC_DIR / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(STATIC_DIR / "index.html") 
