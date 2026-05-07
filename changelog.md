# SweepOS Changelog

## 2026-05-07 — Neo-Noir Glass Monitor Restyle

Full UI restyle from glassmorphism to Neo-Noir Glass Monitor design system.

- Rewrote `globals.css` with complete design token system (colors, shadows, spacing, radii)
- Canonical title bar: app icon, teal app name, tagline, flat about/settings icons, circular window controls
- Created AboutModal component with overlay, GitHub badge, escape-to-close
- Sidebar: uppercase section labels, teal active state with left border accent, collapsible
- Status bar: green status dot + "Status: Ready | 9 modules" left, version in teal right
- Dashboard stat cards with colored left borders (teal/blue/green/yellow)
- All cards use gradient backgrounds + layered shadows (no backdrop-filter reliance)
- Glass panel, button variants (primary/ghost/danger/warning/success), data table, toggle, checkbox
- Floating frameless window: transparent body padding, body::before rounded shadow, hasShadow false
- Window controls via contextBridge + ipcMain.handle (invoke pattern)
- Added electronAPI type declarations, asset module declarations (env.d.ts)
- Electron config: frame false, transparent true, backgroundColor #00000000, Linux enable-transparent-visuals flag
