from collections.abc import AsyncIterator

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request

from app.services.github_client import GitHubClient

router = APIRouter(prefix="/api/github", tags=["github"])


async def get_github_client(request: Request) -> AsyncIterator[GitHubClient]:
    token = request.session.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    client = GitHubClient(token)
    try:
        yield client
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=exc.response.status_code,
            detail="GitHub API request failed",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="GitHub API request failed") from exc
    finally:
        await client.close()


@router.get("/user")
async def get_user(client: GitHubClient = Depends(get_github_client)):
    return await client.get_user()


@router.get("/repos")
async def get_repos(client: GitHubClient = Depends(get_github_client)):
    return await client.get_repos()


@router.get("/repos/{owner}/{repo}/commits")
async def get_commits(
    owner: str,
    repo: str,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.get_commits(owner, repo)


@router.get("/repos/{owner}/{repo}/pulls")
async def get_pulls(
    owner: str,
    repo: str,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.get_pulls(owner, repo)


@router.get("/repos/{owner}/{repo}/issues")
async def get_issues(
    owner: str,
    repo: str,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.get_issues(owner, repo)
