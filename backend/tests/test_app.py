import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers.github import get_github_client


@pytest.fixture(autouse=True)
def clear_dependency_overrides():
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health(client):
    response = client.get('/health')

    assert response.status_code == 200
    assert response.json() == {'status': 'ok', 'service': 'neko-code-api'}


def test_auth_me_without_session(client):
    response = client.get('/auth/me')

    assert response.status_code == 200
    assert response.json() == {'authenticated': False}


def test_github_login_redirects_to_github(client):
    response = client.get('/auth/github', follow_redirects=False)

    assert response.status_code in {302, 307}
    assert response.headers['location'].startswith('https://github.com/login/oauth/authorize')


def test_github_requires_authentication(client):
    response = client.get('/api/github/repos')

    assert response.status_code == 401
    assert response.json() == {'detail': 'Not authenticated'}


def test_github_endpoints(client):
    calls = []

    class FakeGitHubClient:
        async def get_user(self):
            calls.append(('user',))
            return {'login': 'octocat'}

        async def get_repos(self):
            calls.append(('repos',))
            return [{'name': 'Neko-Code'}]

        async def get_commits(self, owner, repo):
            calls.append(('commits', owner, repo))
            return [{'sha': 'abc123'}]

        async def get_pulls(self, owner, repo):
            calls.append(('pulls', owner, repo))
            return [{'number': 1}]

        async def get_issues(self, owner, repo):
            calls.append(('issues', owner, repo))
            return [{'number': 2}]

    async def override_github_client():
        yield FakeGitHubClient()

    app.dependency_overrides[get_github_client] = override_github_client

    expected_responses = {
        '/api/github/user': {'login': 'octocat'},
        '/api/github/repos': [{'name': 'Neko-Code'}],
        '/api/github/repos/Kimi-svga/Neko-Code/commits': [{'sha': 'abc123'}],
        '/api/github/repos/Kimi-svga/Neko-Code/pulls': [{'number': 1}],
        '/api/github/repos/Kimi-svga/Neko-Code/issues': [{'number': 2}],
    }

    for path, expected in expected_responses.items():
        response = client.get(path)
        assert response.status_code == 200
        assert response.json() == expected

    assert calls == [
        ('user',),
        ('repos',),
        ('commits', 'Kimi-svga', 'Neko-Code'),
        ('pulls', 'Kimi-svga', 'Neko-Code'),
        ('issues', 'Kimi-svga', 'Neko-Code'),
    ]
