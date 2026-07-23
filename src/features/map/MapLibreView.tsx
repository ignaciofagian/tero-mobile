import React, { useMemo } from 'react';
import { WebView } from 'react-native-webview';
import { buildMapHtml } from './mapHtml';
import type { MapLibreViewProps, MapMessage } from './mapTypes';

/** Wrapper nativo (Expo Go): el mapa vive en un WebView. */
export function MapLibreView(props: MapLibreViewProps) {
  const { onSelectFeature, onPickPoint, ...config } = props;
  const html = useMemo(
    () => buildMapHtml(config),
    // No se recarga al cambiar selectedId (la selección se maneja dentro del mapa).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.visibleLayerIds.join(','), config.highlightLayerId, config.captureMode, config.features.length],
  );

  function handle(raw: string) {
    try {
      const m = JSON.parse(raw) as MapMessage;
      if (m.type === 'select') onSelectFeature?.(m.id);
      else if (m.type === 'point') onPickPoint?.(m.lng, m.lat);
    } catch {
      /* ignore */
    }
  }

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html }}
      onMessage={(e) => handle(e.nativeEvent.data)}
      javaScriptEnabled
      domStorageEnabled
      style={{ flex: 1, backgroundColor: '#dfebe0' }}
    />
  );
}
