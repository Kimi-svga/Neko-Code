import os
import secrets

os.environ.setdefault("SECRET_KEY", secrets.token_hex(32))
os.environ.setdefault("GITHUB_CLIENT_ID", secrets.token_hex(16))
os.environ.setdefault("GITHUB_CLIENT_SECRET", secrets.token_hex(32))
