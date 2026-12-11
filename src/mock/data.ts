/**
 * Datos de ejemplo del esqueleto. Los tipos espejan el modelo real del backend
 * (platform Field module + platform-web/src/features/field). Claves verificadas:
 *
 * - La unidad que baja el teléfono es el PAQUETE, no el proyecto
 *   (GET /api/field/packages/mine). Un proyecto puede tener varios paquetes.
 * - El manifiesto trae CONFIG congelada: formularios (schema), capas curadas con
 *   role (Operational/Reference) + featuresUrl, mapa base, área de trabajo, maxZoom.
 * - Los DATOS de las capas NO vienen en el paquete: se bajan de featuresUrl y se
 *   cachean para offline ("Feature data is not snapshotted").
 * - Las TAREAS fluyen en vivo, fuera del paquete (GET /api/field/tasks/mine).
 * - Crear nuevo vs elegir existente = geometryMode del formulario.
 *   CapturePoint = el punto nuevo ES el relevamiento (capa virtual Survey).
 *
 * NADA de esto pega a la red: es todo estático + estado en memoria.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'boolean'
  | 'image'
  | 'signature';

/** Espeja FormGeometryMode del backend. */
export type FormGeometryMode = 'None' | 'CapturePoint' | 'TargetFeature';

/** Rol de la capa dentro del paquete (define qué se puede relevar). */
export type LayerRole = 'Operational' | 'Reference';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required?: boolean;
  options?: string[];
  sample?: string;
  unit?: string;
}

export interface Form {
  id: string;
  name: string;
  version: number;
  geometryMode: FormGeometryMode;
  /** TargetFeature: capa operativa cuyos features releva. */
  targetLayerId?: string;
  fields: FormField[];
}

export type GeometryKind = 'polygon' | 'line' | 'point';

/**
 * Un elemento de una capa (lote, curso de agua, punto). Coords en [lng, lat]
 * reales (GeoJSON) — se dibujan sobre el mapa real (MapLibre). Para polygon,
 * `coords` es el anillo exterior (se cierra solo).
 */
export interface Feature {
  id: string;
  layerId: string;
  label: string;
  attrs: { label: string; value: string }[];
  geometry: { kind: GeometryKind; coords: number[][] };
}

export interface Layer {
  id: string;
  name: string;
  role: LayerRole;
  geometryType: GeometryKind;
  /** En el modelo real esto es featuresUrl; acá son los features cacheados. */
  featureIds: string[];
}

export type TaskStatus = 'pending' | 'in_progress' | 'synced';

export interface Task {
  id: string;
  packageId: string;
  title: string;
  formId: string;
  featureId: string | null;
  status: TaskStatus;
  dueLabel?: string;
}

export interface FieldPackage {
  id: string;
  projectId: string;
  name: string;
  /** Última versión publicada disponible (releases/latest). */
  version: number;
  sizeLabel: string;
  formIds: string[];
  layers: Layer[];
  hasBaseMap: boolean;
  workAreaLabel: string;
  /** Versión descargada en el teléfono; null = no descargado. */
  installedVersion: number | null;
}

export function isDownloaded(pkg: FieldPackage): boolean {
  return pkg.installedVersion !== null;
}

/** Hay una versión nueva publicada respecto de la descargada. */
export function hasUpdate(pkg: FieldPackage): boolean {
  return pkg.installedVersion !== null && pkg.installedVersion < pkg.version;
}

export interface Project {
  id: string;
  orgId: string;
  name: string;
  icon: string;
}

export interface Org {
  id: string;
  name: string;
}

export const orgs: Org[] = [
  { id: 'org-agro', name: 'Monitoreo Agro' },
  { id: 'org-fore', name: 'Forestal Sur' },
];

export const projects: Record<string, Project> = {
  'prj-soja': { id: 'prj-soja', orgId: 'org-agro', name: 'Recorrida soja 26/27', icon: 'clipboard-outline' },
  'prj-prend': { id: 'prj-prend', orgId: 'org-fore', name: 'Prendimiento Norte', icon: 'leaf-outline' },
};

// Coordenadas reales [lng, lat] en zona sojera de Soriano, Uruguay.
export const features: Record<string, Feature> = {
  'feat-l14': {
    id: 'feat-l14',
    layerId: 'layer-lotes',
    label: 'Lote 14 — El Ombú',
    geometry: {
      kind: 'polygon',
      coords: [[-57.965, -33.468], [-57.957, -33.467], [-57.956, -33.474], [-57.964, -33.475]],
    },
    attrs: [
      { label: 'Cultivo', value: 'Soja' },
      { label: 'Siembra', value: '12/11' },
      { label: 'Superficie', value: '42 ha' },
      { label: 'Variedad', value: 'DM 53i54' },
      { label: 'Padrón', value: '#8842' },
    ],
  },
  'feat-l22': {
    id: 'feat-l22',
    layerId: 'layer-lotes',
    label: 'Lote 22 — La Loma',
    geometry: {
      kind: 'polygon',
      coords: [[-57.945, -33.476], [-57.936, -33.475], [-57.935, -33.482], [-57.944, -33.483]],
    },
    attrs: [
      { label: 'Cultivo', value: 'Soja' },
      { label: 'Siembra', value: '05/11' },
      { label: 'Superficie', value: '38 ha' },
      { label: 'Padrón', value: '#8851' },
    ],
  },
  'feat-l9': {
    id: 'feat-l9',
    layerId: 'layer-lotes',
    label: 'Lote 9 — El Sauce',
    geometry: {
      kind: 'polygon',
      coords: [[-57.960, -33.485], [-57.951, -33.484], [-57.950, -33.491], [-57.959, -33.492]],
    },
    attrs: [
      { label: 'Cultivo', value: 'Soja' },
      { label: 'Padrón', value: '#8830' },
    ],
  },
  // Capa de referencia (solo fondo): un curso de agua.
  'feat-arroyo': {
    id: 'feat-arroyo',
    layerId: 'layer-cursos',
    label: 'Arroyo del Sauce',
    geometry: {
      kind: 'line',
      coords: [[-57.970, -33.492], [-57.958, -33.483], [-57.946, -33.487], [-57.933, -33.478]],
    },
    attrs: [{ label: 'Tipo', value: 'Curso de agua' }],
  },
};

const layerLotes: Layer = {
  id: 'layer-lotes',
  name: 'Lotes relevables',
  role: 'Operational',
  geometryType: 'polygon',
  featureIds: ['feat-l14', 'feat-l22', 'feat-l9'],
};
const layerCursos: Layer = {
  id: 'layer-cursos',
  name: 'Cursos de agua',
  role: 'Reference',
  geometryType: 'line',
  featureIds: ['feat-arroyo'],
};

export const forms: Record<string, Form> = {
  // Modo TargetFeature: releva sobre un lote existente (elegís de la capa).
  'form-monitoreo': {
    id: 'form-monitoreo',
    name: 'Monitoreo fitosanitario',
    version: 2,
    geometryMode: 'TargetFeature',
    targetLayerId: 'layer-lotes',
    fields: [
      { id: 'fenologia', type: 'select', label: 'Estado fenológico', required: true, options: ['V6', 'R1', 'R3', 'R5.3', 'R6'], sample: 'R5.3' },
      { id: 'afectado', type: 'number', label: '% afectado estimado', required: true, unit: '%', sample: '25' },
      { id: 'muestreo', type: 'number', label: 'Puntos de muestreo', sample: '8' },
      { id: 'fotos', type: 'image', label: 'Fotos georreferenciadas', required: true },
      { id: 'obs', type: 'textarea', label: 'Observaciones', sample: 'Síntomas concentrados en el sector norte.' },
      { id: 'firma', type: 'signature', label: 'Firma del responsable' },
    ],
  },
  // Modo CapturePoint: creás un punto nuevo donde encuentres algo (autoservicio).
  'form-hallazgo': {
    id: 'form-hallazgo',
    name: 'Hallazgo en recorrida',
    version: 1,
    geometryMode: 'CapturePoint',
    fields: [
      { id: 'tipo', type: 'select', label: 'Tipo de hallazgo', required: true, options: ['Anegamiento', 'Plaga', 'Vuelco', 'Otro'], sample: 'Anegamiento' },
      { id: 'severidad', type: 'select', label: 'Severidad', options: ['Baja', 'Media', 'Alta'], sample: 'Media' },
      { id: 'fotos', type: 'image', label: 'Fotos', required: true },
      { id: 'nota', type: 'textarea', label: 'Nota', sample: 'Zona baja con agua estancada.' },
    ],
  },
};

export const packages: Record<string, FieldPackage> = {
  'pkg-soja': {
    id: 'pkg-soja',
    projectId: 'prj-soja',
    name: 'Zona sur — soja 26/27',
    version: 3,
    sizeLabel: '18 MB',
    formIds: ['form-monitoreo', 'form-hallazgo'],
    layers: [layerLotes, layerCursos],
    hasBaseMap: true,
    workAreaLabel: 'Seccional 7ª',
    installedVersion: null,
  },
  // Ya descargado y con una versión nueva disponible (v2 > v1) para demostrar
  // "Actualizar" en la gestión de paquetes.
  'pkg-prend': {
    id: 'pkg-prend',
    projectId: 'prj-prend',
    name: 'Rodales norte',
    version: 2,
    sizeLabel: '24 MB',
    formIds: ['form-hallazgo'],
    layers: [{ ...layerLotes, id: 'layer-rodales', name: 'Rodales' }],
    hasBaseMap: true,
    workAreaLabel: 'Cuartel 3',
    installedVersion: 1,
  },
};

export const tasks: Task[] = [
  { id: 'task-14', packageId: 'pkg-soja', title: 'Lote 14 — El Ombú', formId: 'form-monitoreo', featureId: 'feat-l14', status: 'pending', dueLabel: 'vence 24/7' },
  { id: 'task-22', packageId: 'pkg-soja', title: 'Lote 22 — La Loma', formId: 'form-monitoreo', featureId: 'feat-l22', status: 'in_progress' },
  { id: 'task-9', packageId: 'pkg-soja', title: 'Lote 9 — El Sauce', formId: 'form-monitoreo', featureId: 'feat-l9', status: 'synced' },
];

export function orgName(orgId: string): string {
  return orgs.find((o) => o.id === orgId)?.name ?? '';
}

/** Paquetes "míos" agrupados por organización (espeja packages/mine por membresía). */
export function myPackagesByOrg(): { org: Org; items: FieldPackage[] }[] {
  return orgs
    .map((org) => ({
      org,
      items: Object.values(packages).filter((pkg) => projects[pkg.projectId]?.orgId === org.id),
    }))
    .filter((group) => group.items.length > 0);
}

export function packageTaskCount(packageId: string): number {
  return tasks.filter((t) => t.packageId === packageId && t.status !== 'synced').length;
}

export function operationalLayers(pkg: FieldPackage): Layer[] {
  return pkg.layers.filter((l) => l.role === 'Operational');
}
