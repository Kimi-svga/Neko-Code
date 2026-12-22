import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('App', () => {
  it('renders the dashboard reference content', () => {
    render(<App />)

    expect(screen.getByText('Neko Code')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('commit, push, review, terminal...'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'feat: catppuccin theme' }),
    ).toBeInTheDocument()
    expect(screen.getByText('БЫСТРЫЕ ДЕЙСТВИЯ')).toBeInTheDocument()
    expect(screen.getByText('ПОСЛЕДНИЕ КОММИТЫ')).toBeInTheDocument()
  })

  it('switches between dashboard and profile', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    expect(screen.getByRole('heading', { name: 'Профиль' })).toBeInTheDocument()
    expect(screen.getByText('@neko_dev')).toBeInTheDocument()
    expect(screen.getByText('248')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Дашборд' }))

    expect(
      screen.getByRole('heading', { name: 'feat: catppuccin theme' }),
    ).toBeInTheDocument()
  })

  it('toggles sounds and changes the theme', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    const sounds = screen.getByRole('switch', { name: 'Neko sounds' })
    expect(sounds).toHaveAttribute('aria-checked', 'false')

    await user.click(sounds)
    expect(sounds).toHaveAttribute('aria-checked', 'true')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Тема' }), 'Catppuccin Latte')
    expect(document.documentElement).toHaveAttribute('data-theme', 'latte')
  })

  it('hides a dashboard card', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Скрыть PR' }))

    expect(screen.queryByText('открытые')).not.toBeInTheDocument()
  })

  it('fills the command line from a quick action', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Push' }))

    expect(screen.getByLabelText('Командная строка')).toHaveValue('Push ')
  })

  it('provides GitHub OAuth login links', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('link', { name: 'Войти с GitHub' })).toHaveAttribute(
      'href',
      '/auth/github',
    )

    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    expect(screen.getByRole('link', { name: 'Войти с GitHub' })).toHaveAttribute(
      'href',
      '/auth/github',
    )
  })
})
