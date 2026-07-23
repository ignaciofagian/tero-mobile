import type { GeometryKind } from '../../mock/data';

export interface MapFeature {
  id: string;
  layerId: string;
  kind: GeometryKind;
  coords: number[][];
  label: string;
  role: 'Operational' | 'Reference';
}

export interface MapConfig {
  features: MapFeature[];
  visibleLayerIds: string[];
  /** Picker: resalta esta capa y atenúa el resto (solo ella es seleccionable). */
  highlightLayerId?: string;
  selectedId?: string;
  /** Permite tocar el mapa vacío para crear un punto (CapturePoint). */
  captureMode?: boolean;
  /** Posición GPS [lng, lat]. */
  gps?: [number, number];
}

export interface MapLibreViewProps extends MapConfig {
  onSelectFeature?: (id: string) => void;
  onPickPoint?: (lng: number, lat: number) => void;
}

/** Mensajes WebView → RN. */
export type MapMessage =
  | { type: 'select'; id: string }
  | { type: 'point'; lng: number; lat: number };
