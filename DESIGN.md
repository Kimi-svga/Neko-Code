# NekoDev Design System

## Philosophy

From developer to developer. Dense, predictable, mobile-first interface for people who write code.

## Principles

1. Developer is a colleague, not a user — dense, predictable interface. No ten-screen tutorials.
2. Intent over navigation — command line and gestures as the primary entry.
3. Modularity as freedom — Bento panel is a constructor.
4. Restraint equals professionalism — one accent, borders instead of shadows for content.
5. Mobile means thumb — primary actions in the bottom third of the screen.
6. Cat is a rare sight — mascot in brand and fallbacks only.

## Anti-slop checklist

- No generic gradient heroes.
- No nested card grids without a clear purpose.
- No eyebrow labels everywhere.
- No font-only makeover; use a coherent design system.
- One accent color and clear borders for content.
- Liquid glass only for floating layers, never for all content.

## Typography

- UI: Inter.
- Code and brand: JetBrains Mono.
- Sizes: 11px labels, 14px body, 18–24px titles, 32px metrics.

## Themes

- `neko` — Neko Midnight, default: deep graphite surfaces with a mint accent.
- `mocha` — Catppuccin Mocha.
- `latte` — Catppuccin Latte.
- `tokyo-night` — Tokyo Night.
- `nord` — Nord.
- `gruvbox` — Gruvbox.
- `one-dark` — One Dark.
- `dracula` — Dracula.
- `monokai` — Monokai.

Selected theme is stored in `localStorage` under `neko-theme`.

## Geometry and liquid glass

- Radii: 6px small buttons, 10–12px inner controls, 18px Bento tiles and floating layers; 16px on small phones.
- Layout: fluid mobile column, two-column Bento from 480px, up to 1040px on desktop.
- Content: opaque surfaces with stronger 1px borders for key containers.
- Liquid glass: tab bar, editor bottom panel, command sheet, editor sheets (commit, PR, Quick Open, settings).
- Glass: 82% surface, backdrop blur 24px, saturate 160%, subtle border and shadow.

## Visual hierarchy

- Primary text uses brighter theme tokens; muted text stays readable.
- Key containers use `surface-3` borders.
- Headings and metrics use 700 weight and larger sizes.
- Accent is reserved for the brand, active states, focus, and primary actions.
- Motion: ≤200ms, ease-out; reduced-motion preferences are respected.

## Mobile UX

- Touch targets: 44–48px on coarse-pointer devices.
- Primary actions in the bottom third of the screen.
- Bottom tab bar with labels.
- Every gesture paired with a visible control.
- Loading, error, and empty states for all remote data.
- Editor optimized for quick fixes and code review, not a desktop IDE clone.

## Bento

- One column on small screens, two columns from 480px.
- Quick actions: two columns on small screens, four from 480px.
- Card titles use sentence case; no uppercase eyebrow labels.
- Hidden cards are stored in `localStorage` under `neko-hidden-cards` and can be restored.
- Files flow: file list → full-screen view/edit; no sidebar inside the editor and tabs stay visible while loading.
- Editor palette: Ctrl/Cmd+Shift+P for commands and files; Find/Replace sheet keeps read-only View mode safe.

## PWA

- Installable standalone app with NekoDev icons and Apple touch icon.
- Production-only service worker registration; no service worker in Vite development.
- Offline fallback covers the app shell and public static assets, not authenticated data.
- `/api/`, `/auth/`, and `/health` always bypass the service worker cache.
- Install UI uses the browser's `beforeinstallprompt`; iOS users install through Safari's Share menu.
- Push MVP supports repo-specific PR/issues notifications through a signed GitHub webhook.
- Push subscriptions use SQLite; browser PushManager stores the subscription and localStorage keeps only the repo preference.
- VAPID keys and the webhook secret are environment-only values; private keys are never returned by the API.
