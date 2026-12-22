<div align="center">

# 🐾 Neko Code

**From developer to developer.**

A mobile developer cockpit: code editor, GitHub integration, commits, and a modular Bento dashboard — all in one place. Built with character, designed for focus.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Made with Love](https://img.shields.io/badge/made%20with-%E2%9D%A4%EF%B8%8F-red?style=flat-square)](https://t.me/P4Devl)
[![Philosophy](https://img.shields.io/badge/philosophy-from%20developer%20to%20developer-14b8a6?style=flat-square)](#-philosophy)
[![Status](https://img.shields.io/badge/status-in%20development-fab387?style=flat-square)](#-roadmap)
[![Telegram](https://img.shields.io/badge/telegram-@P4Devl-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://t.me/P4Devl)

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
| 🍱 **Bento Dashboard** | Modular grid: repository, PRs, issues, commits, agent status, CI. Add and remove modules freely. |
| ⌨️ **Command Line** | `commit`, `push`, `pull`, `pr`, `branch`, `run`, `terminal` — everything through one input. |
| 💻 **Code Editor** | Monaco Editor with syntax highlighting and language switching (JS, PY, TS, HTML, CSS). |
| 🌿 **Git Operations** | Commit history, commit creation, push/pull (demo + real GitHub API in progress). |
| 🐙 **GitHub Integration** | GitHub OAuth (in development), repositories, PRs, issues. |
| 🎨 **Themes** | Catppuccin, Tokyo Night, Nord, Gruvbox, One Dark, Dracula and Monokai. |
| 🧊 **Liquid Glass** | Floating layers only: tab bar and bottom sheets. Content stays opaque with borders. |
| 🐱 **Cat Mascot** | Empty states and success toasts. Otherwise — a clean interface. |

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology |
|---|---|
| **Frontend** | React + Vite + TypeScript |
| **Styling** | CSS variables, 8 developer themes |
| **Editor** | Monaco Editor |
| **Icons** | Lucide (Iconify CDN) |
| **Fonts** | Inter + JetBrains Mono |
| **Backend** | Python + FastAPI |
| **Auth** | GitHub OAuth 2.0 |
| **Hosting** | Render (Docker, Free Plan) |
| **Database** | Supabase PostgreSQL (Free) |
| **PWA** | Vite PWA Plugin |
| **Keep-alive** | GitHub Actions / Cloudflare Worker |

</div>

---

## 🚀 Quick Start

### Demo (single file)

```bash
# Download and open in browser
neko-code-catppuccin.html
```

Local development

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

Tests

Frontend tests require Node.js 22.22.2+.

```bash
# Frontend
cd frontend
npm test

# Backend (from repository root)
cd ..
PYTHONPATH=backend pytest backend/tests
```

Docker

```bash
docker build -t neko-code .
docker run -p 10000:8000 neko-code
```

---

📁 Project Structure

```
neko-code/
├── frontend/               # React + Vite + TypeScript
│   └── src/
│       ├── App.tsx         # Dashboard, Profile, navigation
│       ├── main.tsx
│       └── styles.css      # Catppuccin tokens and layout
├── backend/                # Python + FastAPI
│   ├── app/
│   │   ├── routers/        # OAuth, GitHub proxy
│   │   ├── services/       # GitHub API client
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
├── Dockerfile
├── LICENSE
└── README.md
```

---

🎨 Design System

Palette (Catppuccin Mocha)
```
Token Color Purpose
--bg #1e1e2e App background
--surface-1 #181825 Cards, panels
--surface-2 #313244 Nested elements
--surface-3 #45475a Active states
--accent #cba6f7 Single accent (Mauve)
--success #a6e3a1 Status dots
--warning #fab387 Status dots
--error #f38ba8 Status dots
```
Typography
```
· UI: Inter
· Code: JetBrains Mono
· Sizes: 11px (labels), 13px (body), 16px (titles), 22px (numbers)

Geometry

· Radii: 6px (buttons), 10px (inner), 16px (Bento tiles)
· Depth: 1px borders + surface contrast, no shadows
· Motion: ≤200ms, ease-out
```
---
```
🗺️ Roadmap

☑ Demo version (Bento + Monaco + Catppuccin)
☑ Philosophy and design system
☑ React + Vite scaffold
☐ GitHub OAuth (backend proxy)
☐ Real repositories and commits
☐ File editing and branch switching
☐ PWA manifest
☐ Android widget (TWA)
☐ Public launch
```
---

🤝 Contributing

The project is open to ideas and PRs. If you want to suggest a module, theme, or improvement — open an issue or reach out on Telegram.

---

📬 Contact

<div align="center">

Author: Kimi-svga
From developer to developer. 

</div>
