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


def test_github_file_endpoints(client):
    calls = []

    class FakeGitHubClient:
        async def get_repo_tree(self, owner, repo, branch):
            calls.append(('tree', owner, repo, branch))
            return [{'path': 'src/main.py', 'type': 'blob'}]

        async def get_file_content(self, owner, repo, path, ref):
            calls.append(('get', owner, repo, path, ref))
            return {'path': path, 'sha': 'abc123', 'content': 'print("hi")'}

        async def update_file_content(self, owner, repo, path, content, message, sha, branch):
            calls.append(('update', owner, repo, path, content, message, sha, branch))
            return {'content': {'path': path, 'sha': 'def456'}}

    async def override_github_client():
        yield FakeGitHubClient()

    app.dependency_overrides[get_github_client] = override_github_client

    tree_response = client.get('/api/github/repos/Kimi-svga/Neko-Code/tree?branch=main')
    assert tree_response.status_code == 200
    assert tree_response.json() == [{'path': 'src/main.py', 'type': 'blob'}]

    file_response = client.get('/api/github/repos/Kimi-svga/Neko-Code/contents/src/main.py?ref=main')
    assert file_response.status_code == 200
    assert file_response.json()['content'] == 'print("hi")'

    update_response = client.put(
        '/api/github/repos/Kimi-svga/Neko-Code/contents/src/main.py',
        json={
            'content': 'print("bye")',
            'message': 'Update main.py',
            'sha': 'abc123',
            'branch': 'main',
        },
    )
    assert update_response.status_code == 200
    assert update_response.json() == {'content': {'path': 'src/main.py', 'sha': 'def456'}}

    assert calls == [
        ('tree', 'Kimi-svga', 'Neko-Code', 'main'),
        ('get', 'Kimi-svga', 'Neko-Code', 'src/main.py', 'main'),
        (
            'update',
            'Kimi-svga',
            'Neko-Code',
            'src/main.py',
            'print("bye")',
            'Update main.py',
            'abc123',
            'main',
        ),
    ]


def test_github_branches_endpoint(client):
    class FakeGitHubClient:
        async def get_repo_branches(self, owner, repo):
            return [{'name': 'main'}, {'name': 'feature'}]

    async def override_github_client():
        yield FakeGitHubClient()

    app.dependency_overrides[get_github_client] = override_github_client

    response = client.get('/api/github/repos/Kimi-svga/Neko-Code/branches')

    assert response.status_code == 200
    assert response.json() == [{'name': 'main'}, {'name': 'feature'}]


def test_github_create_pull_request(client):
    calls = []

    class FakeGitHubClient:
        async def create_pull_request(self, owner, repo, title, head, base, body):
            calls.append(('create_pull', owner, repo, title, head, base, body))
            return {'number': 42, 'html_url': 'https://github.com/Kimi-svga/Neko-Code/pull/42'}

    async def override_github_client():
        yield FakeGitHubClient()

    app.dependency_overrides[get_github_client] = override_github_client

    response = client.post(
        '/api/github/repos/Kimi-svga/Neko-Code/pulls',
        json={
            'title': 'feat: major update',
            'head': 'feature',
            'base': 'main',
            'body': 'Description',
        },
    )

    assert response.status_code == 200
    assert response.json()['number'] == 42
    assert calls == [
        (
            'create_pull',
            'Kimi-svga',
            'Neko-Code',
            'feat: major update',
            'feature',
            'main',
            'Description',
        )
    ]
