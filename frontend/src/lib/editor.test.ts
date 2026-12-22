import { File, FileCode, FileJson, FileText, Image } from 'lucide-react'
import { describe, expect, it } from 'vitest'

import { encodePath, getFileIcon, getLanguageFromPath } from './editor'

describe('editor helpers', () => {
  it('detects many programming languages', () => {
    expect(getLanguageFromPath('src/App.tsx')).toBe('typescript')
    expect(getLanguageFromPath('src/main.py')).toBe('python')
    expect(getLanguageFromPath('src/Main.java')).toBe('java')
    expect(getLanguageFromPath('src/main.cpp')).toBe('cpp')
    expect(getLanguageFromPath('src/main.go')).toBe('go')
    expect(getLanguageFromPath('src/lib.rs')).toBe('rust')
    expect(getLanguageFromPath('Dockerfile')).toBe('dockerfile')
    expect(getLanguageFromPath('README.md')).toBe('markdown')
    expect(getLanguageFromPath('unknown.file')).toBe('plaintext')
  })

  it('encodes file paths', () => {
    expect(encodePath('src/my file.ts')).toBe('src/my%20file.ts')
  })

  it('provides file icons', () => {
    expect(getFileIcon('package.json')).toBe(FileJson)
    expect(getFileIcon('README.md')).toBe(FileText)
    expect(getFileIcon('logo.png')).toBe(Image)
    expect(getFileIcon('src/App.tsx')).toBe(FileCode)
    expect(getFileIcon('LICENSE')).toBe(File)
  })
})
