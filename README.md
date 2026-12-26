<div align="center">

# NekoDev

**From developer to developer.**

A mobile developer cockpit: code editor, GitHub integration, commits, and a modular Bento dashboard — all in one place. Built for focus, touch, and quick fixes.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Made with Love](https://img.shields.io/badge/Made%20with%20Love-%E2%9D%A4%EF%B8%8F-red.svg?style=flat-square)](https://t.me/P4Devl)

</div>

---

## 🧭 Philosophy

> **From developer to developer.**

We don't build an app for everyone. We build a tool for people who write code. Every decision — from gestures to color — is made from one question: *"What will a developer feel when they open this at 2 AM, with one hand on the phone?"*

**Six principles:**

1. **Developer is a colleague, not a user** — dense, predictable interface. No ten-screen tutorials.
2. **Intent over navigation** — command line and gestures as the primary entry.
3. **Modularity as freedom** — Bento panel is a constructor: build your own cockpit.
4. **Restraint equals professionalism** — one accent, borders instead of shadows.
5. **Mobile means thumb** — primary actions in the bottom third of the screen.
6. **Cat is a rare sight** — mascot in empty states and success toasts only.

---

## ✨ Features

| Module | Description |
|---|---|
| 🍱 **Bento Dashboard** | Responsive real repositories, latest commit, PR/issues counts, quick actions. Hide and restore modules freely. |
| 👤 **Profile** | GitHub bio, company/location/links, stats, recent repositories, and appearance settings. |
| ⌨️ **Command Palette** | Bottom sheet with Git commands: `commit`, `push`, `pull`, `pr`, `branch`, `run`, `terminal`. |
| 💻 **Code Editor** | Files browser with full-screen view/edit mode, stable tabs, Find/Replace, Command Palette, Quick Open, QuickTools, local draft recovery, editor settings, commit diff preview, create PR, many programming languages, file icons, and GitHub API saves. |
| 🌿 **Git Operations** | Commit history, file update commits with custom messages, and pull request creation. |
| 🐙 **GitHub Integration** | GitHub OAuth, real user profile, repositories, PRs, issues. |
| 🎨 **Themes** | Neko Midnight, Catppuccin Mocha/Latte, Tokyo Night, Nord, Gruvbox, One Dark, Dracula, Monokai. |
| 🧊 **Liquid Glass** | Floating layers only: tab bar, editor bottom panel, command sheet, editor sheets. Content stays opaque with stronger borders. |
| 📱 **PWA** | Installable app shell, offline static caching, install button, and Apple touch icon. API and auth responses are never cached. |
| 🔔 **Push MVP** | Repo-specific PR/issues notifications through GitHub webhooks, VAPID, and SQLite subscriptions. |
| 🐱 **Cat Mascot** | Brand mark and fallbacks. Otherwise — a clean interface. |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React + Vite + TypeScript |
| **Styling** | CSS variables, 9 developer themes, liquid glass |
| **Editor** | Monaco Editor |
| **Icons** | Lucide + GitHub mark |
| **Fonts** | Inter + JetBrains Mono |
| **Backend** | Python + FastAPI |
| **Auth** | GitHub OAuth 2.0 |
| **Hosting** | Render (Docker) |
| **Sessions** | Supabase PostgreSQL planned for server-side sessions |

---

## 🚀 Quick Start

### Local development

```bash
# Clone
git clone https://github.com/Kimi-svga/Neko-Code.git
cd Neko-Code

# Frontend
cd frontend
npm install
npm run dev
```

```bash
# Backend (in another terminal, from repository root)
cp .env.example .env
# Fill SECRET_KEY, GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env
python -m pip install -r backend/requirements-dev.txt
PYTHONPATH=backend uvicorn app.main:app --reload --port 8000
```

GitHub OAuth and sessions require `SECRET_KEY`, `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.

### Tests

Frontend tests require Node.js 22.22.2+.

```bash
# Frontend
cd frontend
npm test

# Backend (from repository root)
cd ..
PYTHONPATH=backend pytest backend/tests
```

### Docker

```bash
docker build -t neko-code .
docker run -p 10000:8000 neko-code
```

---

📁 Project Structure

```
neko-code/
├── frontend/               # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/     # Dashboard, EditorPage, CommandPalette, States
│   │   ├── lib/            # API client, GitHub data hook, editor helpers
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css      # themes, layout, liquid glass
│   └── index.html
├── backend/                # Python + FastAPI
│   ├── app/
│   │   ├── routers/        # OAuth, GitHub proxy, files, branches
│   │   ├── services/       # GitHub API client
│   │   ├── config.py
│   │   └── main.py
│   └── tests/
├── DESIGN.md
├── Dockerfile
├── LICENSE
└── README.md
```

---

🎨 Design System

Default palette (Neko Midnight)
```
Token Color Purpose
--bg #0b0f14 App background
--surface-1 #131a22 Cards, panels
--surface-2 #1c2732 Nested elements
--surface-3 #2d3d4a Borders and active states
--accent #8be9c0 Mint accent
--success #7ee2a8 Status dots
```

Typography
```
· UI: Inter
· Code and brand: JetBrains Mono
· Sizes: 11px (labels), 14px (body), 18–24px (titles), 32px (metrics)
```

Geometry

· Radii: 6px (small buttons), 10–12px (inner), 18px (Bento tiles and floating layers)
· Layout: fluid mobile column, two-column Bento from 480px, up to 1040px on desktop
· Depth: 1px borders + surface contrast for content
· Liquid glass: tab bar, editor bottom panel, command sheet, editor sheets (commit, PR, Quick Open, settings)
· Motion: ≤200ms, ease-out

See [DESIGN.md](DESIGN.md) for principles and mobile UX rules.

---

📱 PWA

- Production registers `/sw.js`; the Vite development server does not register it.
- The service worker caches the app shell and public static assets for offline launch.
- `/api/`, `/auth/`, and `/health` bypass the cache.
- The install button appears when the browser supports `beforeinstallprompt`.
- On iOS, use Safari → Share → Add to Home Screen.

### Push notifications (MVP)

- Enable push in **Profile → Push-уведомления** and choose a repository.
- Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in the backend environment.
- Set `GITHUB_WEBHOOK_SECRET` and configure a GitHub webhook with URL `/api/webhooks/github`, content type `application/json`, and events `pull_request` and `issues`.
- Subscriptions are stored in SQLite at `PUSH_DB_PATH` (default `/tmp/neko-push.db`).
- SQLite is suitable for a single-instance MVP. Use a persistent volume or replace the store before running multiple backend instances.
- The SQLite file contains subscription credentials; restrict filesystem access to `PUSH_DB_PATH`.
- The browser stores the push subscription; localStorage keeps only the selected repository preference.

---

🗺️ Roadmap

☑ Demo version (Bento + Monaco + Neko Midnight)
☑ Philosophy and design system
☑ React + Vite scaffold
☑ GitHub OAuth (backend proxy)
☑ Real repositories and commits
☑ File editing and branch switching
☐ Command execution and CI check-runs
☑ PWA manifest and offline app shell
☐ Android widget (TWA)
☐ Public launch

---

🤝 Contributing

The project is open to ideas and PRs. If you want to suggest a module, theme, or improvement — open an issue or reach out to Telegram.

---

📬 Contact

<div align="center">

Author: Kimi-svga
From developer to developer.

</div>
