<div align="center">

# 🐾 Neko Code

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
| 🎨 **Themes** | Catppuccin Mocha/Latte, Tokyo Night, Nord, Gruvbox, One Dark, Dracula, Monokai. |
| 🧊 **Liquid Glass** | Floating layers only: tab bar, editor bottom panel, command sheet, editor settings sheet. Content stays opaque with borders. |
| 🐱 **Cat Mascot** | Brand mark and fallbacks. Otherwise — a clean interface. |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React + Vite + TypeScript |
| **Styling** | CSS variables, 8 developer themes, liquid glass |
| **Editor** | Monaco Editor |
| **Icons** | Lucide + GitHub mark |
| **Fonts** | Golos Text + JetBrains Mono |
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

Default palette (Catppuccin Mocha)
```
Token Color Purpose
--bg #1e1e2e App background
--surface-1 #181825 Cards, panels
--surface-2 #313244 Nested elements
--surface-3 #45475a Active states
--accent #cba6f7 Single accent (Mauve)
--success #a6e3a1 Status dots
```

Typography
```
· UI: Golos Text
· Code: JetBrains Mono
· Sizes: 11px (labels), 13px (body), 16px (titles), 22px (numbers)
```

Geometry

· Radii: 6px (buttons), 10px (inner), 16px (Bento tiles and floating layers)
· Depth: 1px borders + surface contrast for content
· Liquid glass: tab bar, editor bottom panel, command sheet, editor sheets (commit, PR, Quick Open, settings)
· Motion: ≤200ms, ease-out

See [DESIGN.md](DESIGN.md) for principles and mobile UX rules.

---

🗺️ Roadmap

☑ Demo version (Bento + Monaco + Catppuccin)
☑ Philosophy and design system
☑ React + Vite scaffold
☑ GitHub OAuth (backend proxy)
☑ Real repositories and commits
☑ File editing and branch switching
☐ Command execution and CI check-runs
☐ PWA manifest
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
