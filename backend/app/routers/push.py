import hashlib
import hmac
import json
import logging
import re
from functools import lru_cache
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from app.config import settings
from app.services.push_service import send_push
from app.services.push_store import PushStore

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api', tags=['push'])

ALLOWED_PUSH_HOSTS = {
    'fcm.googleapis.com',
    'updates.push.services.mozilla.com',
    'web.push.apple.com',
}
REPO_PATTERN = re.compile(r'^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$')


class PushKeys(BaseModel):
    p256dh: str = Field(min_length=1)
    auth: str = Field(min_length=1)


class PushSubscribeRequest(BaseModel):
    endpoint: str = Field(max_length=2048)
    keys: PushKeys
    repo: str


class PushUnsubscribeRequest(BaseModel):
    endpoint: str = Field(max_length=2048)


@lru_cache
def get_push_store() -> PushStore:
    return PushStore(settings.push_db_path)


def require_user(request: Request) -> dict:
    user = request.session.get('user')
    if not user:
        raise HTTPException(status_code=401, detail='Not authenticated')
    return user


def ensure_push_configured() -> None:
    if not settings.push_enabled:
        raise HTTPException(status_code=503, detail='Push is not configured')


def validate_endpoint(endpoint: str) -> None:
    parsed = urlparse(endpoint)
    try:
        port = parsed.port
    except ValueError:
        raise HTTPException(status_code=400, detail='Invalid push endpoint') from None
    host = parsed.hostname or ''
    allowed_host = host in ALLOWED_PUSH_HOSTS or host.endswith('.notify.windows.com')
    if (
        parsed.scheme != 'https'
        or not allowed_host
        or port not in {None, 443}
        or parsed.username
        or parsed.password
    ):
        raise HTTPException(status_code=400, detail='Invalid push endpoint')


def validate_repo(repo: str) -> None:
    if not REPO_PATTERN.fullmatch(repo):
        raise HTTPException(status_code=400, detail='Invalid repository')


async def deliver(
    store: PushStore,
    subscriptions: list[dict],
    payload: dict,
) -> int:
    notified = 0
    for subscription in subscriptions:
        try:
            sent = await send_push(subscription, payload)
            if sent:
                notified += 1
            else:
                store.delete(subscription['endpoint'])
        except Exception as exc:
            logger.error('Push delivery failed: %s', type(exc).__name__)
    return notified


@router.get('/push/config')
async def push_config():
    return {
        'enabled': settings.push_enabled,
        'publicKey': settings.vapid_public_key,
    }


@router.post('/push/subscribe')
async def subscribe_to_push(
    payload: PushSubscribeRequest,
    request: Request,
    store: PushStore = Depends(get_push_store),
):
    user = require_user(request)
    ensure_push_configured()
    validate_endpoint(payload.endpoint)
    validate_repo(payload.repo)
    store.save(
        endpoint=payload.endpoint,
        user_login=user['login'],
        repo=payload.repo,
        p256dh=payload.keys.p256dh,
        auth=payload.keys.auth,
    )
    return {'ok': True}


@router.post('/push/unsubscribe')
async def unsubscribe_from_push(
    payload: PushUnsubscribeRequest,
    request: Request,
    store: PushStore = Depends(get_push_store),
):
    user = require_user(request)
    store.delete(payload.endpoint, user_login=user['login'])
    return {'ok': True}


@router.post('/push/test')
async def test_push(
    request: Request,
    store: PushStore = Depends(get_push_store),
):
    user = require_user(request)
    ensure_push_configured()
    subscriptions = store.list_for_user(user['login'])
    if not subscriptions:
        raise HTTPException(status_code=404, detail='No push subscriptions')

    notified = await deliver(
        store,
        subscriptions,
        {
            'title': 'NekoDev',
            'body': 'Тестовое push-уведомление работает.',
            'url': settings.app_url,
        },
    )
    if not notified:
        raise HTTPException(status_code=502, detail='Push delivery failed')
    return {'ok': True, 'notified': notified}


@router.post('/webhooks/github')
async def github_webhook(
    request: Request,
    store: PushStore = Depends(get_push_store),
):
    if not settings.github_webhook_secret:
        raise HTTPException(status_code=503, detail='GitHub webhook is not configured')

    body = await request.body()
    signature = request.headers.get('x-hub-signature-256', '')
    expected = 'sha256=' + hmac.new(
        settings.github_webhook_secret.encode(),
        body,
        hashlib.sha256,
    ).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=401, detail='Invalid webhook signature')

    try:
        payload = json.loads(body)
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise HTTPException(status_code=400, detail='Invalid webhook payload') from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=400, detail='Invalid webhook payload')

    event = request.headers.get('x-github-event', '')
    if event not in {'pull_request', 'issues'}:
        return {'ok': True, 'notified': 0}

    action = payload.get('action')
    if action not in {'opened', 'reopened', 'closed'}:
        return {'ok': True, 'notified': 0}

    repository = payload.get('repository') or {}
    repo = repository.get('full_name') if isinstance(repository, dict) else None
    item = payload.get('pull_request') if event == 'pull_request' else payload.get('issue')
    if not isinstance(repo, str) or not isinstance(item, dict):
        return {'ok': True, 'notified': 0}

    subscriptions = store.list_for_repo(repo)
    if not subscriptions:
        return {'ok': True, 'notified': 0}

    action_labels = {
        'opened': 'открыт',
        'reopened': 'открыт снова',
        'closed': 'закрыт',
    }
    item_title = str(item.get('title') or f"#{item.get('number', '')}")
    notification = {
        'title': f"NekoDev · {'PR' if event == 'pull_request' else 'Issue'}",
        'body': f'{action_labels[action]} · {item_title}',
        'url': str(item.get('html_url') or settings.app_url),
    }
    notified = await deliver(store, subscriptions, notification)
    return {'ok': True, 'notified': notified}
