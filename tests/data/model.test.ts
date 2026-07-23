import {
  hasUpdate,
  isDownloaded,
  myPackagesByOrg,
  operationalLayers,
  packageTaskCount,
  packages,
} from '../../src/mock/data';

describe('modelo de paquetes', () => {
  it('distingue descargado de no descargado', () => {
    expect(isDownloaded(packages['pkg-soja'])).toBe(false);
    expect(isDownloaded(packages['pkg-prend'])).toBe(true);
  });

  it('detecta actualización disponible (installedVersion < version)', () => {
    expect(hasUpdate(packages['pkg-prend'])).toBe(true); // v1 instalada, v2 publicada
    expect(hasUpdate(packages['pkg-soja'])).toBe(false); // no descargado
  });

  it('agrupa "mis paquetes" por organización', () => {
    const groups = myPackagesByOrg();
    expect(groups.map((g) => g.org.name)).toEqual(['Aseguradora Norte', 'Forestal Sur']);
    expect(groups.every((g) => g.items.length === 1)).toBe(true);
  });

  it('cuenta solo las tareas no sincronizadas del paquete', () => {
    // pkg-soja: task-14 (pending) + task-22 (in_progress) + task-9 (synced)
    expect(packageTaskCount('pkg-soja')).toBe(2);
  });

  it('expone solo las capas operativas (relevables)', () => {
    const op = operationalLayers(packages['pkg-soja']);
    expect(op.map((l) => l.id)).toEqual(['layer-lotes']);
  });
});
