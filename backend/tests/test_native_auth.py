import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers.native_auth import get_http_client


@pytest.fixture(autouse=True)
def clear_dependency_overrides():
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def override_http_client(handler):
    transport = httpx.MockTransport(handler)

    async def override():
        async with httpx.AsyncClient(transport=transport) as client:
            yield client

    app.dependency_overrides[get_http_client] = override


def test_native_device_start(client):
    def handler(request):
        assert request.url.host == 'github.com'
        assert request.url.path == '/login/device/code'
        return httpx.Response(
            200,
            json={
                'device_code': 'device-test',
                'user_code': 'ABCD-1234',
                'verification_uri': 'https://github.com/login/device',
                'verification_uri_complete': 'https://github.com/login/device?user_code=ABCD-1234',
                'expires_in': 900,
                'interval': 5,
            },
        )

    override_http_client(handler)
    response = client.post('/auth/native/device/start')

    assert response.status_code == 200
    assert response.json()['user_code'] == 'ABCD-1234'
    assert response.json()['device_code'] == 'device-test'


def test_native_device_pending(client):
    def handler(request):
        return httpx.Response(200, json={'error': 'authorization_pending'})

    override_http_client(handler)
    response = client.post('/auth/native/device/poll', json={'device_code': 'device-test'})

    assert response.status_code == 202
    assert response.json() == {'status': 'pending'}


def test_native_device_success(client):
    def handler(request):
        if request.url.path == '/login/oauth/access_token':
            return httpx.Response(200, json={'access_token': 'native-test-token'})
        if request.url.host == 'api.github.com' and request.url.path == '/user':
            assert request.headers['authorization'] == 'Bearer native-test-token'
            return httpx.Response(200, json={'login': 'octocat'})
        raise AssertionError(request.url)

    override_http_client(handler)
    response = client.post('/auth/native/device/poll', json={'device_code': 'device-test'})

    assert response.status_code == 200
    assert response.json()['status'] == 'authenticated'
    assert response.json()['access_token'] == 'native-test-token'
    assert response.json()['user']['login'] == 'octocat'


def test_github_accepts_native_bearer_token(client, monkeypatch):
    tokens = []

    class FakeGitHubClient:
        def __init__(self, token):
            tokens.append(token)

        async def get_repos(self):
            return [{'name': 'Neko-Code'}]

        async def close(self):
            return None

    monkeypatch.setattr('app.routers.github.GitHubClient', FakeGitHubClient)
    response = client.get(
        '/api/github/repos',
        headers={'Authorization': 'Bearer native-test-token'},
    )

    assert response.status_code == 200
    assert response.json() == [{'name': 'Neko-Code'}]
    assert tokens == ['native-test-token']


def test_github_create_branch_with_bearer(client, monkeypatch):
    calls = []

    class FakeGitHubClient:
        def __init__(self, token):
            calls.append(('token', token))

        async def create_branch(self, owner, repo, branch, base):
            calls.append((owner, repo, branch, base))
            return {'ref': f'refs/heads/{branch}'}

        async def close(self):
            return None

    monkeypatch.setattr('app.routers.github.GitHubClient', FakeGitHubClient)
    response = client.post(
        '/api/github/repos/octocat/Neko-Code/branches',
        json={'branch': 'feature/native', 'base': 'main'},
        headers={'Authorization': 'Bearer native-test-token'},
    )

    assert response.status_code == 200
    assert response.json() == {'ref': 'refs/heads/feature/native'}
    assert calls == [
        ('token', 'native-test-token'),
        ('octocat', 'Neko-Code', 'feature/native', 'main'),
    ]
