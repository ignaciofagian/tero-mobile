import type { MapConfig, MapFeature } from './mapTypes';

/**
 * Construye el HTML de un mapa MapLibre GL (online, tiles OSM). El mismo HTML
 * corre dentro de un WebView (nativo) o un iframe (web). Los datos van inline
 * como GeoJSON; los toques vuelven a RN por postMessage.
 */
export function buildMapHtml(config: MapConfig): string {
  const visible = new Set(config.visibleLayerIds);
  const shown = config.features.filter((f) => visible.has(f.layerId));

  const geojson = {
    type: 'FeatureCollection',
    features: shown.map((f) => ({
      type: 'Feature',
      id: f.id,
      properties: {
        id: f.id,
        layerId: f.layerId,
        role: f.role,
        // Atenuado si hay una capa resaltada y no es la suya (modo picker).
        dim: config.highlightLayerId ? f.layerId !== config.highlightLayerId : false,
        selectable: config.highlightLayerId ? f.layerId === config.highlightLayerId : f.role === 'Operational',
      },
      geometry: toGeoJson(f),
    })),
  };

  const gps = config.gps ? JSON.stringify(config.gps) : 'null';
  const captureMode = config.captureMode ? 'true' : 'false';
  const initialSelected = config.selectedId ? JSON.stringify(config.selectedId) : 'null';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" />
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
  html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
  .maplibregl-ctrl-attrib { font-size: 10px; }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var DATA = ${JSON.stringify(geojson)};
  var GPS = ${gps};
  var CAPTURE = ${captureMode};
  var selectedId = ${initialSelected};

  function send(obj) {
    var s = JSON.stringify(obj);
    if (window.ReactNativeWebView) { window.ReactNativeWebView.postMessage(s); }
    else if (window.parent) { window.parent.postMessage(s, '*'); }
  }

  var map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://a.tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '© OpenStreetMap',
        },
      },
      layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
    },
    center: [-57.95, -33.48],
    zoom: 12,
    attributionControl: true,
  });

  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  function setSelected(id) {
    if (selectedId) map.setFeatureState({ source: 'features', id: selectedId }, { selected: false });
    selectedId = id;
    if (id) map.setFeatureState({ source: 'features', id: id }, { selected: true });
  }

  map.on('load', function () {
    map.addSource('features', { type: 'geojson', data: DATA, promoteId: 'id' });

    // Relleno de polígonos (lotes).
    map.addLayer({
      id: 'fill', type: 'fill', source: 'features',
      filter: ['==', ['geometry-type'], 'Polygon'],
      paint: {
        'fill-color': '#1f6c4e',
        'fill-opacity': ['case',
          ['boolean', ['feature-state', 'selected'], false], 0.45,
          ['get', 'dim'], 0.05,
          0.22],
      },
    });
    // Contorno de polígonos.
    map.addLayer({
      id: 'outline', type: 'line', source: 'features',
      filter: ['==', ['geometry-type'], 'Polygon'],
      paint: {
        'line-color': ['case', ['boolean', ['feature-state', 'selected'], false], '#0d3325', '#1f6c4e'],
        'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3, 1.4],
        'line-opacity': ['case', ['get', 'dim'], 0.25, 1],
      },
    });
    // Líneas (capas de referencia: cursos de agua).
    map.addLayer({
      id: 'lines', type: 'line', source: 'features',
      filter: ['==', ['geometry-type'], 'LineString'],
      paint: { 'line-color': '#3d7fa6', 'line-width': 3, 'line-opacity': ['case', ['get', 'dim'], 0.3, 0.9] },
    });

    if (GPS) {
      map.addSource('gps', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Point', coordinates: GPS } } });
      map.addLayer({ id: 'gps', type: 'circle', source: 'gps',
        paint: { 'circle-radius': 6, 'circle-color': '#1565c0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
    }

    if (selectedId) setSelected(selectedId);

    // Ajusta el encuadre a lo mostrado.
    try {
      var b = new maplibregl.LngLatBounds();
      DATA.features.forEach(function (f) {
        var g = f.geometry;
        var rings = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates;
        rings.forEach(function (c) { b.extend(c); });
      });
      if (!b.isEmpty()) map.fitBounds(b, { padding: 48, maxZoom: 15, duration: 0 });
    } catch (e) {}

    map.on('click', function (e) {
      var feats = map.queryRenderedFeatures(e.point, { layers: ['fill', 'lines'] });
      var hit = null;
      for (var i = 0; i < feats.length; i++) {
        if (feats[i].properties && feats[i].properties.selectable) { hit = feats[i]; break; }
      }
      if (hit) {
        setSelected(hit.properties.id);
        send({ type: 'select', id: hit.properties.id });
      } else if (CAPTURE) {
        send({ type: 'point', lng: e.lngLat.lng, lat: e.lngLat.lat });
      }
    });

    map.on('mouseenter', 'fill', function () { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'fill', function () { map.getCanvas().style.cursor = ''; });
  });
</script>
</body>
</html>`;
}

function toGeoJson(f: MapFeature) {
  if (f.kind === 'polygon') {
    const ring = [...f.coords];
    const [fx, fy] = ring[0];
    const [lx, ly] = ring[ring.length - 1];
    if (fx !== lx || fy !== ly) ring.push([fx, fy]);
    return { type: 'Polygon', coordinates: [ring] };
  }
  if (f.kind === 'line') return { type: 'LineString', coordinates: f.coords };
  return { type: 'Point', coordinates: f.coords[0] };
}
