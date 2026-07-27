# tests

Tests automatizados de **tero-mobile** — Jest (`jest-expo`) + React Native Testing
Library.

```bash
npm test          # corre toda la suite una vez
npm run test:watch
```

## Organización

```
tests/
  data/    model.test.ts        Lógica del modelo: descargado/actualización,
                                 agrupación de paquetes, conteo de tareas, capas operativas
  state/   queue.test.tsx       Cola de sincronización: encolar, contar pendientes,
                                 syncAll, clientId (uuid v4)
  survey/  SurveyField.test.tsx Formulario interactivo: cambiar un select, escribir
                                 en un número, toggle, agregar foto, firmar
  api/     client.test.ts       Cliente HTTP: headers Authorization + X-Organization-Id,
                                 refresh transparente en 401, ApiError con code/message
```

## Convenciones

- Los componentes exponen **`testID`** (en web se renderiza como `data-testid`);
  las queries usan `getByTestId` / `option-<campo>-<opción>` para apuntar sin
  depender de estilos ni textos.
- **RNTL 14 es asíncrono**: `render()` y `fireEvent` devuelven promesas, así que
  los tests son `async` y usan `await`.
- Los tests de contexto/estado ejercitan el hook desde un componente consumidor
  (más estable que `renderHook` con React 19).

## Qué se cubre hoy

Lógica de datos, la cola offline y la interactividad del formulario (el punto que
había que verificar: **que al completar el formulario se puedan cambiar las
opciones**). Pendiente a futuro: tests de navegación de pantallas completas y del
mapa (WebView, requiere mocks).
