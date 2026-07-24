import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { USE_MOCK } from '../../config';
import { orgs as mockOrgs } from '../../mock/data';
import { useAuth } from '../auth/session';
import { coreApi } from './api';

/**
 * La identidad es global (cross-org); el usuario elige con qué organización
 * trabaja. Todas las rutas de Field van con ese id en el header
 * X-Organization-Id, así que la organización activa vive en un solo lugar.
 */
export interface ActiveOrg {
  id: string;
  name: string;
}

interface OrgValue {
  orgs: ActiveOrg[];
  activeOrgId: string | null;
  activeOrg: ActiveOrg | null;
  setActiveOrgId: (id: string) => void;
  loading: boolean;
  error: string | null;
}

const OrgContext = createContext<OrgValue | null>(null);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);

  // Con backend: se resuelven desde el JWT (sin header de tenant). En mock,
  // las organizaciones de ejemplo, sin pegar a la red.
  const query = useQuery({
    queryKey: ['organizations'],
    queryFn: () => coreApi.organizations(),
    enabled: !USE_MOCK && status === 'signedIn',
    staleTime: 5 * 60 * 1000,
  });

  const orgs = useMemo<ActiveOrg[]>(
    () =>
      USE_MOCK
        ? mockOrgs.map((o) => ({ id: o.id, name: o.name }))
        : (query.data ?? []).map((o) => ({ id: o.id, name: o.name })),
    [query.data],
  );

  // Al resolverse la lista, quedar en la primera organización disponible.
  useEffect(() => {
    if (activeOrgId && orgs.some((o) => o.id === activeOrgId)) return;
    if (orgs.length > 0) setActiveOrgId(orgs[0].id);
  }, [orgs, activeOrgId]);

  // Cerrar sesión limpia la selección.
  useEffect(() => {
    if (status === 'signedOut') setActiveOrgId(null);
  }, [status]);

  const value = useMemo<OrgValue>(
    () => ({
      orgs,
      activeOrgId,
      activeOrg: orgs.find((o) => o.id === activeOrgId) ?? null,
      setActiveOrgId,
      loading: !USE_MOCK && status === 'signedIn' && query.isLoading,
      error: query.error instanceof Error ? query.error.message : null,
    }),
    [orgs, activeOrgId, status, query.isLoading, query.error],
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg(): OrgValue {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg debe usarse dentro de <OrgProvider>');
  return ctx;
}

/** Lectura tolerante para consumidores que pueden vivir fuera del provider (p. ej. tests). */
export function useOptionalOrg(): OrgValue | null {
  return useContext(OrgContext);
}
