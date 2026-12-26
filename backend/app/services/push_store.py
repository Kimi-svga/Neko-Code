import sqlite3
import threading
from pathlib import Path
from typing import Any


class PushStore:
    def __init__(self, path: str):
        self.path = path
        if path != ':memory:':
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._connection = sqlite3.connect(path, check_same_thread=False)
        self._connection.row_factory = sqlite3.Row
        self._lock = threading.Lock()
        with self._lock, self._connection:
            self._connection.execute(
                """
                CREATE TABLE IF NOT EXISTS push_subscriptions (
                    endpoint TEXT PRIMARY KEY,
                    user_login TEXT NOT NULL,
                    repo TEXT NOT NULL,
                    p256dh TEXT NOT NULL,
                    auth TEXT NOT NULL,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )

    def close(self) -> None:
        with self._lock:
            self._connection.close()

    def save(
        self,
        *,
        endpoint: str,
        user_login: str,
        repo: str,
        p256dh: str,
        auth: str,
    ) -> None:
        with self._lock, self._connection:
            self._connection.execute(
                """
                INSERT INTO push_subscriptions (endpoint, user_login, repo, p256dh, auth)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(endpoint) DO UPDATE SET
                    user_login = excluded.user_login,
                    repo = excluded.repo,
                    p256dh = excluded.p256dh,
                    auth = excluded.auth
                """,
                (endpoint, user_login, repo, p256dh, auth),
            )

    def delete(self, endpoint: str, user_login: str | None = None) -> None:
        query = 'DELETE FROM push_subscriptions WHERE endpoint = ?'
        params: list[Any] = [endpoint]
        if user_login is not None:
            query += ' AND user_login = ?'
            params.append(user_login)
        with self._lock, self._connection:
            self._connection.execute(query, params)

    def list_for_user(self, user_login: str) -> list[dict[str, Any]]:
        return self._list('user_login = ?', (user_login,))

    def list_for_repo(self, repo: str) -> list[dict[str, Any]]:
        return self._list('repo = ?', (repo,))

    def _list(self, where: str, params: tuple[str, ...]) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._connection.execute(
                f'SELECT endpoint, user_login, repo, p256dh, auth FROM push_subscriptions WHERE {where}',
                params,
            ).fetchall()
        return [dict(row) for row in rows]
