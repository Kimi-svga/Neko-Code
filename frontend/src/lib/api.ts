export type AuthUser = {
  login: string
  name: string
  avatar: string | null
}

export type AuthMe = {
  authenticated: boolean
  user?: AuthUser
  meta?: {
    author: string
    telegram: string
  }
}

export type GitHubUser = {
  login: string
  name: string | null
  avatar_url: string
  public_repos: number
  public_gists?: number
  followers: number
  following: number
  html_url: string
  bio?: string | null
  blog?: string | null
  location?: string | null
  email?: string | null
  company?: string | null
  twitter_username?: string | null
  created_at?: string
  updated_at?: string
}

export type Repository = {
  id: number
  name: string
  full_name: string
  owner: {
    login: string
  }
  default_branch: string
  updated_at: string
  html_url: string
  description?: string | null
  language?: string | null
  stargazers_count?: number
  forks_count?: number
}

export type GitHubCommit = {
  sha: string
  commit: {
    message: string
    author: {
      date: string | null
    } | null
  }
  html_url: string
}

export type PullRequest = {
  id: number
  number: number
  title: string
  state: string
  html_url: string
}

export type GitHubIssue = {
  id: number
  number: number
  title: string
  state: string
  html_url: string
  pull_request?: unknown
}

export type GitHubBranch = {
  name: string
  commit: {
    sha: string
  }
  protected: boolean
}

export type RepoFile = {
  path: string
  type: string
  sha: string
  size?: number
}

export type FileContent = {
  path: string
  sha: string
  content: string
  size?: number
  html_url?: string
}

export type FileUpdateResponse = {
  content: {
    sha: string
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('neko:unauthorized'))
    }
    throw new Error(`Request failed with status ${response.status}`)
  }

  return (await response.json()) as T
}
