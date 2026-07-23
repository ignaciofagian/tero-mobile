import React, { useEffect, useMemo, useRef, useState } from 'react';
import { buildMapHtml } from './mapHtml';
import type { MapLibreViewProps, MapMessage } from './mapTypes';

/**
 * Wrapper web (react-native-web): el mapa vive en un iframe.
 *
 * Se usa un blob URL (no `srcDoc`): MapLibre crea Web Workers y en un iframe
 * `about:srcdoc` el worker no arranca (el estilo nunca carga y no pide tiles).
 * Un blob: hereda el origen del documento, así el worker y el postMessage andan.
 */
export function MapLibreView(props: MapLibreViewProps) {
  const { onSelectFeature, onPickPoint, ...config } = props;
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const html = useMemo(
    () => buildMapHtml(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.visibleLayerIds.join(','), config.highlightLayerId, config.captureMode, config.features.length],
  );

  const [blobUrl, setBlobUrl] = useState('');
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [html]);

  useEffect(() => {
    function onMsg(event: MessageEvent) {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      try {
        const m = JSON.parse(event.data) as MapMessage;
        if (m.type === 'select') onSelectFeature?.(m.id);
        else if (m.type === 'point') onPickPoint?.(m.lng, m.lat);
      } catch {
        /* ignore non-JSON messages */
      }
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onSelectFeature, onPickPoint]);

  return React.createElement(
    'div',
    { style: { flex: 1, display: 'flex', backgroundColor: '#dfebe0' } },
    blobUrl
      ? React.createElement('iframe', {
          ref: iframeRef,
          src: blobUrl,
          style: { border: 0, width: '100%', height: '100%' },
          title: 'Mapa',
        })
      : null,
  );
}
