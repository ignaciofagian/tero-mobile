# tero-mobile

App móvil de **Tero** — la herramienta de **campo** de la plataforma: el relevador
en el terreno (perito, cuadrilla, técnico) carga datos georreferenciados **offline**
y los sincroniza al recuperar señal.

> Estado: **esqueleto navegable** (Fase 0). El flujo con datos de ejemplo, sin backend
> ni persistencia real. Sirve para ver y ajustar diseño y navegación antes de conectar
> la API.

Stack: **Expo (SDK 57) + React Native + TypeScript + NativeWind** (Tailwind).
Navegación con React Navigation. **Mapa real online con MapLibre GL** (tiles OSM)
dentro de un WebView: en nativo (Expo Go) vía `react-native-webview`; en web vía
`iframe` con blob URL (necesario para que arranquen los Web Workers de MapLibre).
El mapa necesita conexión (tiles + librería por CDN); el offline es la Fase 5.

## Correr

```bash
npm install
npm start
```

Escaneá el QR con **Expo Go**, o `a`/`i` para emulador, o `w` para web.

| Comando | Qué hace |
|---|---|
| `npm start` | Metro + Expo |
| `npx tsc --noEmit` | Chequeo de tipos |
| `npx expo export -p android` | Bundle de prueba (verifica que compila) |

## El modelo (verificado contra el backend `platform`)

**La unidad que baja el teléfono es el PAQUETE, no el proyecto** — un proyecto puede
tener varios. Claves confirmadas en el módulo Field:

- `GET /api/field/packages/mine` → los paquetes del relevador (home).
- `GET /api/field/packages/{id}/releases/latest` → el **manifiesto**: config **congelada**
  (formularios con schema, capas con `role` Operational/Reference + `featuresUrl`, mapa
  base, área de trabajo, maxZoom).
- Los **datos** de las capas NO vienen en el paquete: se bajan de `featuresUrl` y se
  **cachean** para offline.
- Las **tareas fluyen en vivo**, fuera del paquete (`GET /api/field/tasks/mine`).
- Crear nuevo vs elegir existente = `geometryMode` del formulario.
- `POST /api/field/surveys/sync` → subida batch, **idempotente por `clientId`**.

## Flujo (qué probar)

1. **Login** → "Ingresar".
2. **Mis paquetes** — agrupados por organización (identidad global). Tap sin descargar →
3. **Descargar paquete** — 2 partes: manifiesto (config) + datos de capas (cache).
   Al terminar **entra solo** (el trabajo offline es transparente, no un modo).
4. **Tabs del paquete**: Tareas · Relevar · Mapa · Sync.
   - **Tareas** (live) → tocá una → **Relevamiento** → "Guardar (offline)".
   - **Relevar** (autoservicio) → elegí un formulario del paquete:
     - `TargetFeature` → elegís un elemento de la capa operativa → Relevamiento.
     - `CapturePoint` → punto nuevo (el punto ES el relevamiento) → Relevamiento.
   - **Mapa** → capas operativas (relevables) vs referencia (fondo), área punteada;
     tocá un lote → "Relevar", o "+ Punto nuevo".
   - **Sync** → los relevamientos guardados → "Sincronizar".

## Estructura

```
src/
  mock/data.ts          Datos y tipos (espejan el modelo real: paquete, capa+role, form+modo)
  state/queue.tsx       Cola de relevamientos en memoria + clientId (idempotencia)
  components/            UI compartida: Screen, TopBar, Card, Pill, PrimaryButton, Field
  navigation/           RootNavigator (stack) + PackageTabs (tabs) + tipos
  features/
    auth/               Login
    packages/           Mis paquetes + descarga del paquete
    tasks/              Mis tareas (del paquete, live)
    relevar/            Autoservicio: formularios del paquete + picker de elementos
    map/                Mapa real MapLibre (WebView/iframe) + picker adaptado al form
    survey/             Formulario de relevamiento (3 modos de geometría)
    sync/               Cola de sincronización
tailwind.config.js      Paleta de marca (brand/clay/bronze/ink)
```

**Marca:** verde `brand` principal; `clay` (rojo) es **siempre** alerta/estado, nunca
decorativo — misma regla que `tero-web`.

## Qué es real y qué no (esta fase)

Todo es **mock**: sin red, sin SQLite, sin cámara/GPS reales, sin mapa real, sin auth.
La cola de sync vive en memoria (se pierde al recargar). Los tipos de `mock/data.ts` y
`state/queue.tsx` ya están modelados como los del backend para que conectar la API sea
un reemplazo, no una reescritura.

## Conexión al backend (Fase 1)

La app arranca en **modo demo (mock)**: sin `API_BASE_URL`, no pega a la red y sigue
navegable con datos de ejemplo. Para conectar al backend real (`platform`), definí la
URL:

```bash
EXPO_PUBLIC_API_URL=http://localhost:5199 npm start   # web / iOS sim
# emulador Android: http://10.0.2.2:5199
# teléfono físico:  http://<IP-de-tu-PC>:5199  (misma red)
```

Necesitás el backend corriendo: en `../platform`, Docker Desktop + `docker compose up -d`
(Postgres :5439) y la API (`.\run-all.ps1` o `dotnet run`). Usuarios dev sembrados:
`user@demo.com` / `user1234`.

**Qué quedó conectado (capa `src/shared/api` + `src/features/{auth,core,field}`):**

- **Login real (JWT)** + sesión persistida (`expo-secure-store`, `localStorage` en web),
  `GET /api/auth/me`, **refresh transparente** en 401 y **logout**.
- Cliente HTTP con `Authorization` + `X-Organization-Id` por request, errores tipados.
- API tipada lista para el resto: `coreApi.organizations()` (cross-org, resuelve el
  "home por membresía"), `fieldApi.myPackages(orgId)`, `myTasks(orgId)`,
  `latestManifest()`, `syncSurveys()`.

**Qué sigue en modo local (Fase 2+):** las pantallas de paquetes/tareas/mapa/relevar aún
usan el modelo local; falta mapear el **manifiesto → modelo** y cachear en SQLite. La
capa de API ya está para consumir. El flujo real de la Fase 1 (login + orgs) requiere la
base levantada para verificarlo end-to-end.

## Decisiones tomadas

- **Home por membresía** (autoservicio): el relevador ve paquetes de todo proyecto donde
  es miembro de campo, tenga tareas o no. *(Requiere ampliar `packages/mine` en el
  backend, que hoy filtra por tareas abiertas.)*
- **CapturePoint = el relevamiento mismo** (capa virtual Survey): el punto nuevo vive
  como el relevamiento (`lat/lon` en `MobileSurvey`), sin crear feature en otra capa.
- **Ambos modos por formulario** + **acceso Tareas + formularios del paquete**.

## Próximos pasos (roadmap)

| Fase | Qué agrega |
|---|---|
| **1** ✅ | Login real (JWT) + sesión + refresh + capa de API (auth/orgs/field) |
| **2** | Datos reales: `packages/mine` + `tasks/mine`, manifiesto → modelo + cache SQLite |
| **3** | Formulario dinámico real + GPS + fotos, guardado en cola local |
| **4** | Sync batch idempotente + reintentos (**cierra el loop**) |
| **5** | Mapa offline real (MapLibre + tiles del área a disco) |

### A cerrar antes de avanzar

1. **Fotos en el sync** — `MobileSurvey` no lleva binarios. Endpoint de blobs aparte
   (referenciar por id en `answers`) vs. multipart. Toca el backend.
2. **`packages/mine` por membresía** — ampliar la query del backend (ver decisiones).
3. **Refresh de token offline** — sesión y paquete siguen usables sin señal aunque venza
   el access token; solo el sync renueva.
4. **baseUrl / entornos** — dev/prod (la web pega a `localhost:5199`).
