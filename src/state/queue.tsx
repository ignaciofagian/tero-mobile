import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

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
  enqueue: (draft: Omit<SurveyDraft, 'clientId' | 'status' | 'capturedOnUtc'>) => void;
  syncAll: () => void;
}

const QueueContext = createContext<QueueContextValue | null>(null);

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const [drafts, setDrafts] = useState<SurveyDraft[]>([]);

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

  // Simula el POST /api/field/surveys/sync (batch): marca todo como sincronizado.
  const syncAll = useCallback(() => {
    setDrafts((prev) => prev.map((d) => ({ ...d, status: 'synced' })));
  }, []);

  const value = useMemo<QueueContextValue>(
    () => ({
      drafts,
      pendingCount: drafts.filter((d) => d.status === 'queued').length,
      enqueue,
      syncAll,
    }),
    [drafts, enqueue, syncAll],
  );

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}

export function useQueue(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue debe usarse dentro de <QueueProvider>');
  return ctx;
}
