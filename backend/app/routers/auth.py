from fastapi import APIRouter, Request
from fastapi.responses import RedirectResponse
from authlib.integrations.starlette_client import OAuth, OAuthError
from app.config import settings

router = APIRouter(prefix="/auth", tags=["auth"])

oauth = OAuth()
oauth.register(
    name="github",
    client_id=settings.github_client_id,
    client_secret=settings.github_client_secret,
    access_token_url="https://github.com/login/oauth/access_token",
    authorize_url="https://github.com/login/oauth/authorize",
    api_base_url="https://api.github.com/",
    client_kwargs={"scope": settings.github_scope},
)


@router.get("/github")
async def login_github(request: Request):
    return await oauth.github.authorize_redirect(request, settings.github_redirect_uri)


@router.get("/github/callback")
async def callback_github(request: Request):
    try:
        token = await oauth.github.authorize_access_token(request)
    except OAuthError as e:
        return RedirectResponse(url=f"{settings.app_url}/?error={e.error}")

    resp = await oauth.github.get("user", token=token)
    user = resp.json()

    request.session["user"] = {
        "login": user["login"],
        "name": user.get("name") or user["login"],
        "avatar": user.get("avatar_url"),
    }
    request.session["token"] = token["access_token"]

    return RedirectResponse(url=settings.app_url)


@router.get("/me")
async def me(request: Request):
    user = request.session.get("user")
    if not user:
        return {"authenticated": False}
    return {
        "authenticated": True,
        "user": user,
        "meta": {
            "author": settings.author_name,
            "telegram": settings.telegram_url,
        },
    }


@router.post("/logout")
async def logout(request: Request):
    request.session.clear()
    return {"ok": True}
