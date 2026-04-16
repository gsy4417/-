# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── mobile/             # Expo React Native app (이음)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## 이음 App — Two Artifacts

Korean GPS art-running app available as both a mobile app and a web app.

### Web App (`artifacts/web`)

- **Framework**: React + Vite at path `/web/`
- **Maps**: Leaflet + OpenStreetMap (no API key required)
- **State**: localStorage (`ieum_gallery` key)
- **Tabs**: 홈 / 검색 / 자유러닝 / 갤러리
- Pretendard font loaded from CDN

### Mobile App (`artifacts/mobile`)

Korean GPS running app for Expo Go — mirrors the web app 1:1.

#### Architecture

- **Framework**: Expo Router (file-based routing)
- **State**: React Context + AsyncStorage (`RunsContext`, `ieum_runs` key)
- **Maps**: react-native-maps@1.18.0 (pinned for Expo Go compatibility)
- **GPS**: expo-location (native) / browser geolocation (web)
- **UI**: Inter font, sky blue (#0ea5e9) palette, background #F4F7FA

#### 4 Tabs

- `app/(tabs)/index.tsx` — 홈: stats (러닝수/거리/페이스), mini-map, 2 CTAs (자유러닝/아트코스), recent runs
- `app/(tabs)/search.tsx` — 검색: course search + card list, taps to course-detail
- `app/(tabs)/record.tsx` — 자유러닝: map ready-state + bottom panel, Modal for active run + WELL DONE! summary
- `app/(tabs)/gallery.tsx` — 갤러리: all saved runs with delete

#### Key Components

- `components/MiniMap.native.tsx` / `.web.tsx` — Compact map for home
- `components/RunningMap.native.tsx` / `.web.tsx` — Live GPS map with polyline + dashed course overlay
- `components/CourseMap.native.tsx` / `.web.tsx` — Static course path map for course-detail
- `context/RunsContext.tsx` — Run records persisted to AsyncStorage
- `utils/geo.ts` — haversineKm, formatTime, formatPace

#### Running Flow

1. **자유러닝**: Home CTA / record tab bottom button → Modal opens, GPS tracks, stop → WELL DONE! summary → gallery
2. **코스 러닝**: Search → course-detail → "이 코스 달리기" → navigates to record tab with courseId param → Modal opens with dashed guide path overlay

#### Notes

- react-native-maps pinned at 1.18.0 for Expo Go — do NOT upgrade or add to app.json plugins
- Do NOT use lucide-react-native (causes blank screen) — use @expo/vector-icons only
- Platform-specific files (.native.tsx / .web.tsx) handle web fallbacks
