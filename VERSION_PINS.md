# Version Pins

Dependencies held back from latest with reason.

| Package | Pinned | Latest | Reason |
|---------|--------|--------|--------|
| electron | ^35.2.1 | ^42.0.0 | 7 major versions. API breakage risk. Needs dedicated migration. |
| electron-store | ^8.2.0 | ^11.0.2 | v10+ is ESM-only. Electron main process uses CJS. |
| electron-vite | ^3.1.0 | ^5.0.0 | 2 major versions. Config format changes. |
| @vitejs/plugin-react | ^4.4.1 | ^6.0.1 | 2 major versions. Tied to electron-vite compatibility. |
| typescript | ^5.8.3 | ^6.0.3 | Major type system changes. Needs careful migration. |
| lucide-react | ^0.511.0 | ^1.14.0 | 0.x to 1.x. Possible icon name/API changes. |

Last checked: 2026-05-07
