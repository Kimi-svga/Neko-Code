from collections.abc import AsyncIterator

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from app.services.github_client import GitHubClient

router = APIRouter(prefix="/api/github", tags=["github"])


class FileUpdateRequest(BaseModel):
    content: str
    message: str
    sha: str
    branch: str


class PullRequestCreateRequest(BaseModel):
    title: str
    head: str
    base: str
    body: str | None = None


class BranchCreateRequest(BaseModel):
    branch: str
    base: str


async def get_github_client(request: Request) -> AsyncIterator[GitHubClient]:
    authorization = request.headers.get('authorization', '')
    if authorization.lower().startswith('bearer '):
        token = authorization.split(' ', 1)[1].strip()
    else:
        token = request.session.get('token')
    if not token:
        raise HTTPException(status_code=401, detail='Not authenticated')

    client = GitHubClient(token)
    try:
        yield client
    except httpx.HTTPStatusError as exc:
        if exc.response.status_code == 401:
            request.session.clear()
            raise HTTPException(
                status_code=401,
                detail="GitHub authentication failed. Please login again.",
            ) from exc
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


@router.post("/repos/{owner}/{repo}/pulls")
async def create_pull_request(
    owner: str,
    repo: str,
    payload: PullRequestCreateRequest,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.create_pull_request(
        owner,
        repo,
        payload.title,
        payload.head,
        payload.base,
        payload.body,
    )


@router.get("/repos/{owner}/{repo}/issues")
async def get_issues(
    owner: str,
    repo: str,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.get_issues(owner, repo)


@router.get("/repos/{owner}/{repo}/branches")
async def get_repo_branches(
    owner: str,
    repo: str,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.get_repo_branches(owner, repo)


@router.post("/repos/{owner}/{repo}/branches")
async def create_repo_branch(
    owner: str,
    repo: str,
    payload: BranchCreateRequest,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.create_branch(owner, repo, payload.branch, payload.base)


@router.get("/repos/{owner}/{repo}/tree")
async def get_repo_tree(
    owner: str,
    repo: str,
    branch: str,
    client: GitHubClient = Depends(get_github_client),
):
    try:
        return await client.get_repo_tree(owner, repo, branch)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/repos/{owner}/{repo}/contents/{path:path}")
async def get_file_content(
    owner: str,
    repo: str,
    path: str,
    ref: str,
    client: GitHubClient = Depends(get_github_client),
):
    try:
        return await client.get_file_content(owner, repo, path, ref)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.put("/repos/{owner}/{repo}/contents/{path:path}")
async def update_file_content(
    owner: str,
    repo: str,
    path: str,
    payload: FileUpdateRequest,
    client: GitHubClient = Depends(get_github_client),
):
    return await client.update_file_content(
        owner,
        repo,
        path,
        payload.content,
        payload.message,
        payload.sha,
        payload.branch,
    )
