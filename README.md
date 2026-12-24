# Tero mobile

[Español](README.es.md)

Expo + React Native app for field work with unreliable connectivity. A
technician walks the plots, takes measurements and photos, fills in forms and
signs them. The signal comes and goes, and the phone can turn off halfway. The
app is designed to avoid three problems in the field:

- losing a survey;
- duplicating it on a retry;
- making the technician wonder *"is there a connection?"* before saving.

There is one design rule: **everything is saved locally first**. The network is
a consequence, not a condition. When there is a connection, surveys are uploaded
in an idempotent batch, without duplicates.

> **Current state:** the survey queue is kept in memory, so closing the app loses
> the surveys that were not uploaded. Saving it on the device with SQLite is the
> next step (see [Status](#status)).

## What is in this repository

This repository contains **only the mobile app**, and it is **standalone**: you
can download it, run it and go through the whole flow with sample data. It does
not need a server.

- **Demo mode** (default): the app starts with mock data and covers login,
  packages, forms, map, sync queue and navigation. This is the recommended way
  to evaluate the code.
- **Connected mode** (optional): the app talks to a REST backend that implements
  the contract described below (`/api/auth/*` and `/api/field/*`). That backend
  **is not part of this repository** and is not public. The contract is
  documented so that anyone who needs it can implement it.

## Screenshots

<p align="center">
  <img src="docs/screenshots/01-login.jpg" width="220" alt="Login screen" />
  <img src="docs/screenshots/02-packages.jpg" width="220" alt="My packages" />
  <img src="docs/screenshots/03-package-tabs.jpg" width="220" alt="Package tabs" />
</p>
<p align="center">
  <img src="docs/screenshots/04-map.jpg" width="220" alt="Map with plots and a watercourse" />
  <img src="docs/screenshots/05-survey.jpg" width="220" alt="Survey form" />
  <img src="docs/screenshots/06-sync.jpg" width="220" alt="Sync queue" />
</p>

## Stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 57 + React Native 0.86 |
| Language | TypeScript 6 |
| Styles | NativeWind (Tailwind) |
| Navigation | React Navigation (stack + tabs) |
| Remote data | TanStack Query |
| Map | MapLibre GL in a WebView (an iframe on web) |
| Secure storage | expo-secure-store (Keychain / Keystore) |
| Tests | Jest + @testing-library/react-native |

## Running it locally

```bash
npm install
npm start
```

Scan the QR code with **Expo Go**, or press `a` / `i` for an emulator and `w`
for web.

Without the `EXPO_PUBLIC_API_URL` variable, the app starts in **demo mode** with
the sample data. In this mode the login password can be left empty: the whole
flow works without a network.

To connect to a backend that implements the contract:

```bash
# Web / iOS simulator
EXPO_PUBLIC_API_URL=http://localhost:5199 npm start

# Android emulator
EXPO_PUBLIC_API_URL=http://10.0.2.2:5199 npm start

# Physical phone (same Wi-Fi network)
EXPO_PUBLIC_API_URL=http://<host-IP>:5199 npm start
```

Tests: `npm test`. Type checking: `npx tsc --noEmit`.

## Technical highlights

**Idempotent batch sync** — [`src/state/queue.tsx`](src/state/queue.tsx)

Every survey is created with a `clientId`, a UUID generated on the device. The
`POST /api/field/surveys/sync` endpoint takes the whole array and deduplicates by
`clientId`. Sending the same batch twice counts as a single insert. This removes
the *"it was saved, but did it arrive?"* class of errors.

**Packages with a frozen manifest** — [`src/mock/data.ts`](src/mock/data.ts)

The unit of work is not the project, it is a **package**. A package carries a
*frozen* manifest (forms with their schema, curated layers, base map, work area),
so the technician works against a consistent version even if the configuration is
edited on the server in the meantime. Layer data is cached separately
(`featuresUrl`), and tasks are live.

**Schema-driven forms** — [`src/features/survey/`](src/features/survey)

A form is a JSON document with field types (`text`, `select`, `number`, `image`,
`signature`, …) and a `geometryMode` that defines how the geometry is attached:

- `TargetFeature`: surveys an existing feature of a layer.
- `CapturePoint`: creates a new point; the point *is* the survey.
- `None`: no geometry.

Adding a new kind of survey does not touch the mobile code: it is added to the
manifest.

**A real map in a WebView** — [`src/features/map/`](src/features/map)

MapLibre GL with OSM tiles inside `react-native-webview` on native, and an
`iframe` with a blob URL on web (MapLibre's Web Workers need that indirection to
start). The map picker adapts to the form's `geometryMode`.

**Authentication with transparent refresh** — [`src/shared/api/client.ts`](src/shared/api/client.ts)

The JWT is stored in the native Keychain / Keystore, and in `localStorage` on
web. On a `401`, the API layer refreshes the token and retries the original
request without the screen noticing. If the refresh also fails, it signs out.

## Expected backend contract

For the connected mode, the server must implement at least these endpoints. The
types are in [`src/mock/data.ts`](src/mock/data.ts) (domain model) and
[`src/features/*/api.ts`](src/features) (requests and responses).

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login` | Credentials → `{ accessToken, refreshToken, accessTokenExpiresOnUtc }`. |
| `POST /api/auth/refresh` | Refresh token → new pair of tokens. |
| `GET /api/auth/me` | Data of the signed-in user. |
| `GET /api/core/organizations` | Organizations the user belongs to. |
| `GET /api/field/packages/mine` | The technician's packages, by organization. |
| `GET /api/field/packages/{id}/releases/latest` | Frozen manifest of the package. |
| `GET /api/field/tasks/mine` | Live tasks, outside the package. |
| `POST /api/field/surveys/sync` | Batch of surveys, idempotent by `clientId`. |

Layer features are downloaded from a URL in the manifest (`featuresUrl`), which
can point to static files or to a separate API.

## Structure

```
src/
  mock/data.ts           Model + sample data (mirrors the backend contract)
  state/queue.tsx        Survey queue + clientId (idempotency)
  shared/api/            HTTP client with JWT + transparent refresh
  shared/storage.ts      Native SecureStore / localStorage on web
  navigation/            Root stack + package tabs
  components/            Shared UI: Screen, TopBar, Card, Pill, Field, …
  features/
    auth/                Login + persisted session
    core/                Organizations (multi-tenant)
    packages/            My packages + download
    tasks/               Assigned tasks (live, outside the package)
    relevar/             Self-service: the package's forms
    map/                 MapLibre map + picker adapted to the form
    survey/              Dynamic form (three geometry modes)
    sync/                Sync queue
tests/                   Jest + RN Testing Library (api, state, data, survey)
```

## Status

Reference implementation: the whole flow (login → package → survey → sync) can be
navigated in demo mode with the included sample data. The roadmap on the native
side:

| Phase | Scope |
|---|---|
| 0 | UI skeleton, navigation and mock data. |
| 1 | Real login with JWT, persisted session and a typed API layer. |
| 2 | Real data from `packages/mine` and a SQLite cache. |
| 3 | GPS, camera and saving to the local queue. |
| 4 | Batch sync with retries (closes the loop). |
| 5 | Offline map (tiles of the area on disk). |

The app is not production-ready. It is the technical base for a specific survey
app: the data model and the architecture are meant to survive the move to a real
case without a rewrite.

## License

MIT. See [LICENSE](LICENSE).
