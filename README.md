# today-app

Astro SSR + PWA web application for the daily almanac.

Reads daily editions at runtime from `DATA_BASE_URL` (e.g. `https://raw.githubusercontent.com/<user>/today-data/main`) or falls back to `../today-data` locally—no app rebuild required when new days are added.

## Commands
```bash
pnpm dev
pnpm build
pnpm preview
```
