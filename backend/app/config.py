from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    secret_key: str
    github_client_id: str
    github_client_secret: str
    github_redirect_uri: str = "http://localhost:8000/auth/github/callback"
    github_scope: str = "read:user user:email repo"

    app_url: str = "http://localhost:8000"
    allowed_origins: str = "http://localhost:8000"
    telegram_url: str = "https://t.me/P4Devl"
    author_name: str = "Kimi-svga"

    vapid_public_key: str = ""
    vapid_private_key: str = ""
    vapid_subject: str = ""
    github_webhook_secret: str = ""
    push_db_path: str = "/tmp/neko-push.db"

    @property
    def push_enabled(self) -> bool:
        return bool(self.vapid_public_key and self.vapid_private_key)

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
