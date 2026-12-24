# Tero mobile

[English](README.md)

Aplicación móvil Expo + React Native para trabajo de campo con conectividad
intermitente. Un técnico sale a hacer una recorrida: camina lotes, mide,
toma fotografías, completa formularios y firma. La señal va y viene, y el
equipo puede apagarse a mitad de camino. La aplicación está diseñada
para evitar tres problemas en terreno:

- que un relevamiento se pierda;
- que se duplique al reintentar;
- que el técnico deba pensar en *¿hay red?* para decidir si guarda o no.

La regla de diseño es una sola: **todo lo que se guarda, se guarda local
primero**. La red es consecuencia, no condición. Cuando hay conexión, los
relevamientos suben en un batch idempotente, sin duplicados.

> **Estado actual:** la cola de relevamientos se mantiene en memoria, así que al
> cerrar la aplicación se pierden los que no se subieron. Guardarla en el
> dispositivo con SQLite es el próximo paso (ver [Estado](#estado)).

## Qué se publica aquí

Este repositorio contiene **sólo la aplicación móvil**, y es **standalone**:
se descarga, se corre, y se usa el flujo completo con datos de ejemplo. No
requiere ningún servidor para probarla.

- **Modo demo** (por defecto): la aplicación arranca contra un conjunto de
  datos mock y permite ejercitar login, exploración de paquetes,
  formularios, mapa, cola de sincronización y navegación completa. Es el
  camino recomendado para evaluar el código.
- **Modo conectado** (opcional): la aplicación habla con un backend REST
  que implementa el contrato descrito más abajo (endpoints `/api/auth/*`,
  `/api/field/*`). Ese backend **no forma parte de este repositorio** y no
  es público. El contrato está documentado para que, quien lo necesite,
  pueda implementarlo.

## Capturas

<p align="center">
  <img src="docs/screenshots/01-login.jpg" width="220" alt="Pantalla de ingreso" />
  <img src="docs/screenshots/02-packages.jpg" width="220" alt="Mis paquetes" />
  <img src="docs/screenshots/03-package-tabs.jpg" width="220" alt="Tabs del paquete" />
</p>
<p align="center">
  <img src="docs/screenshots/04-map.jpg" width="220" alt="Mapa con lotes y curso de agua" />
  <img src="docs/screenshots/05-survey.jpg" width="220" alt="Formulario de relevamiento" />
  <img src="docs/screenshots/06-sync.jpg" width="220" alt="Cola de sincronización" />
</p>

## Stack

| Área | Elección |
|---|---|
| Framework | Expo SDK 57 + React Native 0.86 |
| Lenguaje | TypeScript 6 |
| Estilos | NativeWind (Tailwind) |
| Navegación | React Navigation (stack + tabs) |
| Datos remotos | TanStack Query |
| Mapa | MapLibre GL en WebView (nativo e iframe en web) |
| Almacenamiento seguro | expo-secure-store (Keychain / Keystore) |
| Pruebas | Jest + @testing-library/react-native |

## Ejecución local

```bash
npm install
npm start
```

Escanear el código QR con **Expo Go**, o usar `a` / `i` para emulador y `w`
para web.

Sin la variable `EXPO_PUBLIC_API_URL`, la aplicación arranca en **modo demo**
con los datos de ejemplo. En este modo la contraseña del login puede quedar
vacía: el flujo completo está disponible sin red.

Para conectar a un backend que implemente el contrato:

```bash
# Web / iOS simulador
EXPO_PUBLIC_API_URL=http://localhost:5199 npm start

# Emulador Android
EXPO_PUBLIC_API_URL=http://10.0.2.2:5199 npm start

# Teléfono físico (misma red Wi-Fi)
EXPO_PUBLIC_API_URL=http://<IP-del-host>:5199 npm start
```

Pruebas: `npm test`. Verificación de tipos: `npx tsc --noEmit`.

## Puntos de interés técnico

**Sincronización por batch idempotente** — [`src/state/queue.tsx`](src/state/queue.tsx)

Cada relevamiento se crea con un `clientId` (UUID generado en el dispositivo).
El endpoint `POST /api/field/surveys/sync` acepta el arreglo completo y
deduplica por `clientId`. Reenviar el mismo batch dos veces cuenta como una
sola inserción. Esto elimina de raíz la clase de errores de *«se guardó pero
no se sabe si llegó»*.

**Paquete con manifiesto congelado** — [`src/mock/data.ts`](src/mock/data.ts)

La unidad de trabajo no es el proyecto: es un **paquete**. El paquete trae
un manifiesto *congelado* (formularios con schema, capas curadas, mapa
base, área de trabajo) para que el técnico opere contra una versión
consistente aun cuando la configuración se edite del lado servidor mientras
él está en el campo. Los datos de las capas se cachean aparte
(`featuresUrl`); las tareas fluyen en vivo.

**Formulario dinámico por schema** — [`src/features/survey/`](src/features/survey)

Un formulario es un JSON con tipos de campo (`text`, `select`, `number`,
`image`, `signature`, …) más un `geometryMode` que define cómo se asocia la
geometría:

- `TargetFeature` — releva sobre un elemento existente de una capa.
- `CapturePoint` — crea un punto nuevo; el punto *es* el relevamiento.
- `None` — sin geometría.

Agregar un tipo nuevo de relevamiento no toca código mobile: se agrega al
manifiesto.

**Mapa real en WebView** — [`src/features/map/`](src/features/map)

MapLibre GL con tiles OSM dentro de `react-native-webview` en nativo, y
`iframe` + blob URL en web (los Web Workers de MapLibre requieren esa
indirección para arrancar). El picker del mapa se adapta al `geometryMode`
del formulario.

**Autenticación con refresh transparente** — [`src/shared/api/client.ts`](src/shared/api/client.ts)

JWT persistido en Keychain / Keystore nativo y `localStorage` en web. Ante
un `401`, la capa de API dispara el refresh y reintenta el request original
sin que la pantalla se entere. Si el refresh también falla, cierra sesión.

## Contrato esperado del backend

Para el modo conectado, el servidor debe implementar al menos los
siguientes endpoints. Las *shapes* de los tipos viven en
[`src/mock/data.ts`](src/mock/data.ts) (modelo de dominio) y
[`src/features/*/api.ts`](src/features) (requests y respuestas).

| Endpoint | Rol |
|---|---|
| `POST /api/auth/login` | Credenciales → `{ accessToken, refreshToken, accessTokenExpiresOnUtc }`. |
| `POST /api/auth/refresh` | Refresh token → nuevo par de tokens. |
| `GET /api/auth/me` | Datos del usuario autenticado. |
| `GET /api/core/organizations` | Organizaciones a las que pertenece el usuario. |
| `GET /api/field/packages/mine` | Paquetes del relevador, por organización. |
| `GET /api/field/packages/{id}/releases/latest` | Manifiesto congelado del paquete. |
| `GET /api/field/tasks/mine` | Tareas vivas, fuera del paquete. |
| `POST /api/field/surveys/sync` | Batch de relevamientos, idempotente por `clientId`. |

Los *features* de las capas se descargan desde una URL incluida en el
manifiesto (`featuresUrl`), que puede resolverse a archivos estáticos o a
una API separada.

## Estructura

```
src/
  mock/data.ts           Modelo + datos de ejemplo (espejan el contrato del backend)
  state/queue.tsx        Cola de relevamientos + clientId (idempotencia)
  shared/api/            Cliente HTTP con JWT + refresh transparente
  shared/storage.ts      SecureStore nativo / localStorage web
  navigation/            Stack raíz + tabs del paquete
  components/            UI compartida: Screen, TopBar, Card, Pill, Field, …
  features/
    auth/                Login + sesión persistida
    core/                Organizaciones (multi-tenant)
    packages/            Mis paquetes + descarga
    tasks/               Tareas asignadas (live, fuera del paquete)
    relevar/             Autoservicio: formularios del paquete
    map/                 Mapa MapLibre + picker adaptado al formulario
    survey/              Formulario dinámico (tres modos de geometría)
    sync/                Cola de sincronización
tests/                   Jest + RN Testing Library (api, state, data, survey)
```

## Estado

Implementación de referencia: el flujo completo (login → paquete → relevar
→ sync) está navegable en modo demo, con los datos de ejemplo incluidos.
Las piezas que siguen en el roadmap del lado nativo:

| Fase | Alcance |
|---|---|
| 0 | Esqueleto de UI, navegación y datos mock. |
| 1 | Login real con JWT, sesión persistida y capa de API tipada. |
| 2 | Datos reales desde `packages/mine` y caché en SQLite. |
| 3 | GPS, cámara y guardado en cola local. |
| 4 | Sincronización por batch con reintentos (cierra el ciclo). |
| 5 | Mapa offline (tiles del área en disco). |

La aplicación no es *production-ready*. Es la base técnica sobre la que se
construye una aplicación de relevamiento concreta: el modelo de datos y la
arquitectura están pensados para no ser reescritos al aterrizar un caso
real.

## Licencia

MIT. Ver [LICENSE](LICENSE).
