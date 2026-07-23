import { features, type FieldPackage } from '../../mock/data';
import type { MapFeature } from './mapTypes';

/** Aplana las capas del paquete en features para el mapa (con su role). */
export function packageMapFeatures(pkg: FieldPackage): MapFeature[] {
  return pkg.layers.flatMap((layer) =>
    layer.featureIds
      .map((id) => features[id])
      .filter(Boolean)
      .map((f) => ({
        id: f.id,
        layerId: layer.id,
        kind: f.geometry.kind,
        coords: f.geometry.coords,
        label: f.label,
        role: layer.role,
      })),
  );
}
