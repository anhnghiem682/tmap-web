# tmap-web

Web app (Desktop + CMS) cho **TMAP — Nền tảng điều hành số vùng nguyên liệu chè Vinatea**.

## Tech stack
- React 18
- Vite + TypeScript (strict)
- TanStack Query (server state)
- Zustand (UI state)
- React Hook Form + Zod (form)
- React Router v6
- Leaflet hoặc Mapbox GL JS (map)
- ESLint + Prettier
- Vitest + React Testing Library + MSW

## Yêu cầu môi trường
- Node.js 20 LTS (qua nvm/fnm)
- npm (hoặc pnpm)

## Setup local
```bash
cp .env.example .env       # điền VITE_API_BASE_URL
npm ci
npm run dev                # http://localhost:5173
```

## Cấu trúc
```
src/
├── app/                  ← shell, router, providers
├── pages/                ← 1 page = 1 route
├── features/             ← business logic theo phân hệ (PH1–PH8)
├── shared/               ← components, hooks, lib, utils dùng chung
├── design-system/        ← token, theme, primitives (theo doc 13)
└── assets/
```

## Lệnh hay dùng
```bash
npm run dev                # dev server
npm run lint               # ESLint
npm run test               # Vitest
npm run build              # production build
npm run preview            # preview build
```

## Tham chiếu
- Context Claude: `../.claude/`
- BA docs: `../document-root-agent/`
- Convention: `../.claude/rules/frontend.md`
- Design system: `../document-root-agent/13-tmap-design-system.md`
- Sitemap: `../document-root-agent/10-tmap-information-architecture.md`
- API catalog: `../.claude/skills/backend-api/SKILL.md`
