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

- UI: Golos Text.
- Code: JetBrains Mono.
- Sizes: 11px labels, 13px body, 16px titles, 22px numbers.

## Themes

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

- Radii: 6px buttons, 10px inner controls, 16px Bento tiles and floating layers.
- Content: opaque surfaces with stronger 1px borders for key containers.
- Liquid glass: tab bar, editor bottom panel, command sheet, editor sheets (commit, PR, Quick Open, settings).
- Glass: 82% surface, backdrop blur 24px, saturate 160%, subtle border and shadow.

## Visual hierarchy

- Primary text uses brighter theme tokens; muted text stays readable.
- Key containers use `surface-3` borders.
- Headings and metrics use 700 weight and larger sizes.
- Motion: ≤200ms, ease-out.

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
