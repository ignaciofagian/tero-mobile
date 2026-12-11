# Capturas de pantalla

Las imágenes referenciadas por el README principal viven en esta carpeta.
Todas se generaron con la aplicación corriendo en **modo demo** (sin backend)
y un viewport móvil (375 × 812).

| Archivo | Pantalla | Qué muestra |
|---|---|---|
| `01-login.jpg` | Ingreso | Logotipo, correo precargado (`tecnico@demo.com`), contraseña vacía, chip inferior `Modo demo (datos de ejemplo)`. |
| `02-packages.jpg` | Mis paquetes | Paquetes agrupados por organización (`Monitoreo Agro` → *Zona sur — soja 26/27* para descargar; `Forestal Sur` → *Rodales norte* con actualización a v2 disponible). |
| `03-package-tabs.jpg` | Tabs del paquete | Vista *Mis tareas* del paquete *Zona sur — soja 26/27* con las tres tareas en estados distintos (Pendiente, En curso, Sincronizada) y los filtros por formulario. Tab bar inferior con los cuatro tabs. |
| `04-map.jpg` | Mapa | MapLibre GL sobre OSM con la capa operativa (*Lotes relevables*) y la capa de referencia (*Cursos de agua*) dibujadas. Botón flotante *Punto nuevo*. |
| `05-survey.jpg` | Formulario | *Monitoreo fitosanitario* abierto para el Lote 14 — El Ombú: select de estado fenológico, porcentaje afectado, puntos de muestreo, carga de fotos, observaciones y firma. Botón *Guardar (offline)*. |
| `06-sync.jpg` | Sincronización | Cola con un relevamiento encolado, su `clientId` corto visible (clave de la idempotencia), botón *Sincronizar* y badge numérico en el tab. |

## Cómo regenerarlas

1. Correr la aplicación en modo demo:

   ```bash
   npm start
   ```

2. En el prompt de Expo, pulsar `w` para abrir en navegador.

3. En Chrome DevTools, activar el modo responsive (viewport 375 × 812 o
   similar). La barra de direcciones y el chrome del navegador quedan fuera
   del recorte.

4. Capturar cada pantalla siguiendo la tabla anterior, sobrescribiendo los
   archivos JPG con el mismo nombre.
