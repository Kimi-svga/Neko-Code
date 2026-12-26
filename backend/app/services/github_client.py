import base64
from typing import Any
from urllib.parse import quote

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

    async def create_pull_request(
        self,
        owner: str,
        repo: str,
        title: str,
        head: str,
        base: str,
        body: str | None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "title": title,
            "head": head,
            "base": base,
        }
        if body is not None:
            payload["body"] = body
        r = await self._client.post(f"/repos/{owner}/{repo}/pulls", json=payload)
        r.raise_for_status()
        return r.json()

    async def get_repo_tree(self, owner: str, repo: str, branch: str) -> list[dict[str, Any]]:
        r = await self._client.get(
            f"/repos/{owner}/{repo}/git/trees/{quote(branch, safe='')}",
            params={"recursive": "1"},
        )
        r.raise_for_status()
        data = r.json()
        if data.get("truncated"):
            raise ValueError("Repository tree is too large")
        return [entry for entry in data.get("tree", []) if entry.get("type") == "blob"]

    async def get_repo_branches(self, owner: str, repo: str) -> list[dict[str, Any]]:
        r = await self._client.get(f"/repos/{owner}/{repo}/branches", params={"per_page": 100})
        r.raise_for_status()
        return r.json()

    async def create_branch(self, owner: str, repo: str, branch: str, base: str) -> dict[str, Any]:
        base_response = await self._client.get(
            f"/repos/{owner}/{repo}/branches/{quote(base, safe='')}"
        )
        base_response.raise_for_status()
        base_sha = base_response.json()["commit"]["sha"]
        r = await self._client.post(
            f"/repos/{owner}/{repo}/git/refs",
            json={"ref": f"refs/heads/{branch}", "sha": base_sha},
        )
        r.raise_for_status()
        return r.json()

    async def get_file_content(self, owner: str, repo: str, path: str, ref: str) -> dict[str, Any]:
        r = await self._client.get(
            f"/repos/{owner}/{repo}/contents/{quote(path, safe='/')}",
            params={"ref": ref},
        )
        r.raise_for_status()
        data = r.json()
        if data.get("type") != "file":
            raise ValueError("Path is not a file")
        content = base64.b64decode(data.get("content", "")).decode("utf-8")
        return {
            "path": data.get("path", path),
            "sha": data["sha"],
            "content": content,
            "size": data.get("size"),
            "html_url": data.get("html_url"),
        }

    async def update_file_content(
        self,
        owner: str,
        repo: str,
        path: str,
        content: str,
        message: str,
        sha: str,
        branch: str,
    ) -> dict[str, Any]:
        r = await self._client.put(
            f"/repos/{owner}/{repo}/contents/{quote(path, safe='/')}",
            json={
                "message": message,
                "content": base64.b64encode(content.encode("utf-8")).decode("ascii"),
                "sha": sha,
                "branch": branch,
            },
        )
        r.raise_for_status()
        return r.json()
