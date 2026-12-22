import { useCallback, useEffect, useState } from 'react'

import {
  apiFetch,
  type AuthMe,
  type GitHubCommit,
  type GitHubIssue,
  type GitHubUser,
  type PullRequest,
  type Repository,
} from './api'

type RepoData = {
  commits: GitHubCommit[]
  pulls: PullRequest[]
  issues: GitHubIssue[]
}

async function fetchRepoData(repo: Repository): Promise<RepoData> {
  const [commits, pulls, issues] = await Promise.all([
    apiFetch<GitHubCommit[]>(`/api/github/repos/${repo.owner.login}/${repo.name}/commits`),
    apiFetch<PullRequest[]>(`/api/github/repos/${repo.owner.login}/${repo.name}/pulls`),
    apiFetch<GitHubIssue[]>(`/api/github/repos/${repo.owner.login}/${repo.name}/issues`),
  ])

  return {
    commits,
    pulls,
    issues: issues.filter((issue) => !issue.pull_request),
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не удалось загрузить данные'
}

export function useGitHubData() {
  const [auth, setAuth] = useState<AuthMe | null>(null)
  const [githubUser, setGithubUser] = useState<GitHubUser | null>(null)
  const [repos, setRepos] = useState<Repository[]>([])
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null)
  const [commits, setCommits] = useState<GitHubCommit[]>([])
  const [pulls, setPulls] = useState<PullRequest[]>([])
  const [issues, setIssues] = useState<GitHubIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const clearData = useCallback(() => {
    setGithubUser(null)
    setRepos([])
    setSelectedRepo(null)
    setCommits([])
    setPulls([])
    setIssues([])
  }, [])

  const applyRepoData = useCallback((data: RepoData) => {
    setCommits(data.commits)
    setPulls(data.pulls)
    setIssues(data.issues)
  }, [])

  const selectRepo = useCallback(
    async (repo: Repository) => {
      setSelectedRepo(repo)
      setCommits([])
      setPulls([])
      setIssues([])
      setLoading(true)
      setError(null)

      try {
        applyRepoData(await fetchRepoData(repo))
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [applyRepoData],
  )

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const me = await apiFetch<AuthMe>('/auth/me')
      setAuth(me)

      if (!me.authenticated) {
        clearData()
        return
      }

      const [user, repoData] = await Promise.all([
        apiFetch<GitHubUser>('/api/github/user'),
        apiFetch<Repository[]>('/api/github/repos'),
      ])

      setGithubUser(user)
      setRepos(repoData)

      const initialRepo = repoData[0] ?? null
      setSelectedRepo(initialRepo)

      if (initialRepo) {
        applyRepoData(await fetchRepoData(initialRepo))
      } else {
        setCommits([])
        setPulls([])
        setIssues([])
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [applyRepoData, clearData])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const logout = useCallback(async () => {
    await apiFetch<{ ok: boolean }>('/auth/logout', { method: 'POST' })
    setAuth({ authenticated: false })
    clearData()
  }, [clearData])

  const handleUnauthorized = useCallback(() => {
    void apiFetch<{ ok: boolean }>('/auth/logout', { method: 'POST' }).catch(() => undefined)
    setAuth({ authenticated: false })
    clearData()
  }, [clearData])

  useEffect(() => {
    window.addEventListener('neko:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('neko:unauthorized', handleUnauthorized)
  }, [handleUnauthorized])

  return {
    auth,
    githubUser,
    repos,
    selectedRepo,
    commits,
    pulls,
    issues,
    loading,
    error,
    selectRepo,
    refresh,
    logout,
  }
}
