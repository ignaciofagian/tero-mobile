import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { USE_MOCK } from '../config';
import { useOptionalOrg } from '../features/core/orgContext';
import { fieldApi, type MobileSurvey } from '../features/field/api';

/**
 * Cola de relevamientos en memoria — el sustituto de esqueleto de la cola SQLite
 * real (Fase 4). Cada relevamiento nace con un `clientId` (uuid) que en el
 * backend hace la subida idempotente: reintentar nunca duplica.
 */
export interface SurveyDraft {
  clientId: string;
  taskId: string | null;
  formId: string;
  title: string;
  answers: Record<string, unknown>;
  latitude: number | null;
  longitude: number | null;
  photos: number;
  capturedOnUtc: string;
  status: 'queued' | 'synced';
}

/** uuid v4 sencillo para el esqueleto (la app real usa expo-crypto). */
export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface QueueContextValue {
  drafts: SurveyDraft[];
  pendingCount: number;
  syncing: boolean;
  enqueue: (draft: Omit<SurveyDraft, 'clientId' | 'status' | 'capturedOnUtc'>) => void;
  /** Sube la cola. Con backend hace POST /surveys/sync (idempotente por clientId). */
  syncAll: () => Promise<void>;
}

const QueueContext = createContext<QueueContextValue | null>(null);

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const [drafts, setDrafts] = useState<SurveyDraft[]>([]);
  const [syncing, setSyncing] = useState(false);
  const activeOrgId = useOptionalOrg()?.activeOrgId ?? null;

  const enqueue = useCallback<QueueContextValue['enqueue']>((draft) => {
    setDrafts((prev) => [
      {
        ...draft,
        clientId: uuid(),
        status: 'queued',
        capturedOnUtc: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  // Sube el batch. En modo demo marca todo como sincronizado; con backend hace
  // el POST real (idempotente por clientId: reintentar nunca duplica).
  const syncAll = useCallback(async () => {
    const queued = drafts.filter((d) => d.status === 'queued');
    if (queued.length === 0) return;

    if (USE_MOCK) {
      setDrafts((prev) => prev.map((d) => ({ ...d, status: 'synced' })));
      return;
    }

    if (!activeOrgId) throw new Error('No hay una organización activa seleccionada.');

    setSyncing(true);
    try {
      const surveys: MobileSurvey[] = queued.map((d) => ({
        clientId: d.clientId,
        formId: d.formId,
        taskId: d.taskId,
        answers: d.answers,
        longitude: d.longitude,
        latitude: d.latitude,
        capturedOnUtc: d.capturedOnUtc,
      }));
      await fieldApi.syncSurveys(activeOrgId, surveys);
      const uploaded = new Set(queued.map((d) => d.clientId));
      setDrafts((prev) => prev.map((d) => (uploaded.has(d.clientId) ? { ...d, status: 'synced' } : d)));
    } finally {
      setSyncing(false);
    }
  }, [drafts, activeOrgId]);

  const value = useMemo<QueueContextValue>(
    () => ({
      drafts,
      pendingCount: drafts.filter((d) => d.status === 'queued').length,
      syncing,
      enqueue,
      syncAll,
    }),
    [drafts, syncing, enqueue, syncAll],
  );

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}

export function useQueue(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue debe usarse dentro de <QueueProvider>');
  return ctx;
}
