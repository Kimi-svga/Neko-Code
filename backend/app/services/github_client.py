from typing import Any
import httpx

GITHUB_API = "https://api.github.com"


class GitHubClient:
    def __init__(self, access_token: str):
        self._client = httpx.AsyncClient(
            base_url=GITHUB_API,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
            },
            timeout=15.0,
        )

    async def close(self) -> None:
        await self._client.aclose()

    async def get_user(self) -> dict[str, Any]:
        r = await self._client.get("/user")
        r.raise_for_status()
        return r.json()

    async def get_repos(self, per_page: int = 30) -> list[dict[str, Any]]:
        r = await self._client.get("/user/repos", params={"sort": "updated", "per_page": per_page})
        r.raise_for_status()
        return r.json()

    async def get_commits(self, owner: str, repo: str, per_page: int = 10) -> list[dict[str, Any]]:
        r = await self._client.get(f"/repos/{owner}/{repo}/commits", params={"per_page": per_page})
        r.raise_for_status()
        return r.json()

    async def get_pulls(self, owner: str, repo: str) -> list[dict[str, Any]]:
        r = await self._client.get(f"/repos/{owner}/{repo}/pulls", params={"state": "open"})
        r.raise_for_status()
        return r.json()

    async def get_issues(self, owner: str, repo: str) -> list[dict[str, Any]]:
        r = await self._client.get(f"/repos/{owner}/{repo}/issues", params={"state": "open"})
        r.raise_for_status()
        return r.json()
