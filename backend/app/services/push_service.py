import asyncio
import json
from typing import Any

from py_vapid import Vapid02
from pywebpush import WebPushException, webpush

from app.config import settings


def load_vapid_private_key() -> Vapid02:
    value = settings.vapid_private_key
    if '-----BEGIN' in value:
        return Vapid02.from_pem(value.encode())
    return Vapid02.from_string(value)


async def send_push(subscription: dict[str, Any], payload: dict[str, Any]) -> bool:
    if not settings.push_enabled:
        raise RuntimeError('Push is not configured')

    subscription_info = {
        'endpoint': subscription['endpoint'],
        'keys': {
            'p256dh': subscription['p256dh'],
            'auth': subscription['auth'],
        },
    }
    try:
        await asyncio.to_thread(
            webpush,
            subscription_info=subscription_info,
            data=json.dumps(payload),
            vapid_private_key=load_vapid_private_key(),
            vapid_claims={'sub': settings.vapid_subject or settings.app_url},
        )
        return True
    except WebPushException as exc:
        if exc.response is not None and exc.response.status_code in {404, 410}:
            return False
        raise
