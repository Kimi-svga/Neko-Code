import { File, FileCode, FileJson, FileText, Image, type LucideIcon } from 'lucide-react'

export const languageOptions = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'csharp', label: 'C#' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'php', label: 'PHP' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'scss', label: 'SCSS' },
  { id: 'less', label: 'Less' },
  { id: 'json', label: 'JSON' },
  { id: 'yaml', label: 'YAML' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'sql', label: 'SQL' },
  { id: 'shell', label: 'Shell' },
  { id: 'dockerfile', label: 'Dockerfile' },
  { id: 'xml', label: 'XML' },
  { id: 'kotlin', label: 'Kotlin' },
  { id: 'swift', label: 'Swift' },
  { id: 'lua', label: 'Lua' },
  { id: 'r', label: 'R' },
  { id: 'scala', label: 'Scala' },
  { id: 'elixir', label: 'Elixir' },
  { id: 'erlang', label: 'Erlang' },
  { id: 'haskell', label: 'Haskell' },
  { id: 'ocaml', label: 'OCaml' },
  { id: 'fsharp', label: 'F#' },
  { id: 'graphql', label: 'GraphQL' },
  { id: 'plaintext', label: 'Plain text' },
] as const

const languageByExtension: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  py: 'python',
  pyi: 'python',
  java: 'java',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  cs: 'csharp',
  go: 'go',
  rs: 'rust',
  rb: 'ruby',
  php: 'php',
  phtml: 'php',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  json: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  sql: 'sql',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  fish: 'shell',
  xml: 'xml',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  lua: 'lua',
  r: 'r',
  scala: 'scala',
  sc: 'scala',
  ex: 'elixir',
  exs: 'elixir',
  erl: 'erlang',
  hrl: 'erlang',
  hs: 'haskell',
  ml: 'ocaml',
  mli: 'ocaml',
  fs: 'fsharp',
  fsx: 'fsharp',
  graphql: 'graphql',
  gql: 'graphql',
  vue: 'html',
  svelte: 'html',
}

export function getLanguageFromPath(path: string): string {
  const fileName = path.split('/').pop()?.toLowerCase() ?? ''

  if (fileName === 'dockerfile') return 'dockerfile'

  const extension = fileName.includes('.') ? fileName.split('.').pop() ?? '' : ''
  return languageByExtension[extension] ?? 'plaintext'
}

const imageExtensions = new Set(['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'])
const textExtensions = new Set(['md', 'txt', 'text', 'log'])
const jsonExtensions = new Set(['json', 'jsonc', 'map'])

export function getFileIcon(path: string): LucideIcon {
  const fileName = path.split('/').pop()?.toLowerCase() ?? ''
  const extension = fileName.includes('.') ? fileName.split('.').pop() ?? '' : ''

  if (jsonExtensions.has(extension)) return FileJson
  if (textExtensions.has(extension)) return FileText
  if (imageExtensions.has(extension)) return Image
  if (extension) return FileCode
  return File
}

export function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/')
}
