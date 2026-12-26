import hashlib
import hmac
import json

import pytest
from fastapi.testclient import TestClient
from py_vapid import Vapid02

from app.config import settings
from app.main import app
from app.routers.push import get_push_store
from app.services.push_service import load_vapid_private_key
from app.services.push_store import PushStore


@pytest.fixture
def push_client(tmp_path, monkeypatch):
    store = PushStore(str(tmp_path / 'push.db'))
    monkeypatch.setattr(settings, 'vapid_public_key', 'public-test-key')
    monkeypatch.setattr(settings, 'vapid_private_key', 'private-test-key')
    monkeypatch.setattr(settings, 'vapid_subject', 'mailto:test@example.com')
    monkeypatch.setattr(settings, 'github_webhook_secret', 'webhook-test-secret')
    app.dependency_overrides[get_push_store] = lambda: store
    monkeypatch.setattr('app.routers.push.require_user', lambda request: {'login': 'octocat'})

    with TestClient(app) as client:
        yield client, store

    app.dependency_overrides.clear()
    store.close()


def test_push_subscription_and_config(push_client):
    client, store = push_client
    response = client.post(
        '/api/push/subscribe',
        json={
            'endpoint': 'https://fcm.googleapis.com/fcm/send/test',
            'keys': {'p256dh': 'p256dh-test', 'auth': 'auth-test'},
            'repo': 'octocat/Neko-Code',
        },
    )

    assert response.status_code == 200
    assert store.list_for_user('octocat')[0]['repo'] == 'octocat/Neko-Code'

    config = client.get('/api/push/config')
    assert config.status_code == 200
    assert config.json() == {'enabled': True, 'publicKey': 'public-test-key'}
    assert 'private-test-key' not in config.text


def test_push_test_endpoint(push_client, monkeypatch):
    client, store = push_client
    store.save(
        endpoint='https://fcm.googleapis.com/fcm/send/test',
        user_login='octocat',
        repo='octocat/Neko-Code',
        p256dh='p256dh-test',
        auth='auth-test',
    )
    calls = []

    async def fake_send(subscription, payload):
        calls.append((subscription['endpoint'], payload))
        return True

    monkeypatch.setattr('app.routers.push.send_push', fake_send)
    response = client.post('/api/push/test')

    assert response.status_code == 200
    assert response.json() == {'ok': True, 'notified': 1}
    assert calls[0][1]['title'] == 'NekoDev'


def test_github_webhook_signature_and_delivery(push_client, monkeypatch):
    client, store = push_client
    store.save(
        endpoint='https://fcm.googleapis.com/fcm/send/test',
        user_login='octocat',
        repo='octocat/Neko-Code',
        p256dh='p256dh-test',
        auth='auth-test',
    )
    calls = []

    async def fake_send(subscription, payload):
        calls.append((subscription['endpoint'], payload))
        return True

    monkeypatch.setattr('app.routers.push.send_push', fake_send)
    payload = {
        'action': 'opened',
        'repository': {'full_name': 'octocat/Neko-Code'},
        'pull_request': {
            'number': 42,
            'title': 'Add push notifications',
            'html_url': 'https://github.com/octocat/Neko-Code/pull/42',
        },
    }
    body = json.dumps(payload).encode()
    signature = 'sha256=' + hmac.new(
        b'webhook-test-secret', body, hashlib.sha256
    ).hexdigest()

    response = client.post(
        '/api/webhooks/github',
        content=body,
        headers={
            'X-Hub-Signature-256': signature,
            'X-GitHub-Event': 'pull_request',
            'Content-Type': 'application/json',
        },
    )

    assert response.status_code == 200
    assert response.json() == {'ok': True, 'notified': 1}
    assert calls[0][1]['body'] == 'открыт · Add push notifications'

    rejected = client.post(
        '/api/webhooks/github',
        content=body,
        headers={
            'X-Hub-Signature-256': 'sha256=invalid',
            'X-GitHub-Event': 'pull_request',
            'Content-Type': 'application/json',
        },
    )
    assert rejected.status_code == 401
    assert len(calls) == 1


def test_vapid_pem_loading(monkeypatch):
    vapid = Vapid02()
    vapid.generate_keys()
    monkeypatch.setattr(settings, 'vapid_private_key', vapid.private_pem().decode())

    loaded = load_vapid_private_key()

    assert isinstance(loaded, Vapid02)
    assert loaded.public_key.public_numbers().x == vapid.public_key.public_numbers().x
    assert loaded.public_key.public_numbers().y == vapid.public_key.public_numbers().y
