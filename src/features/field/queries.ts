import { useQuery } from '@tanstack/react-query';
import { fieldApi } from './api';

/** Paquetes del usuario en la organización activa (GET /api/field/packages/mine). */
export function useMyPackages(orgId: string | null) {
  return useQuery({
    queryKey: ['field', 'packages', orgId],
    queryFn: () => fieldApi.myPackages(orgId!),
    enabled: !!orgId,
  });
}

/** Tareas abiertas del usuario en la organización activa (GET /api/field/tasks/mine). */
export function useMyTasks(orgId: string | null) {
  return useQuery({
    queryKey: ['field', 'tasks', orgId],
    queryFn: () => fieldApi.myTasks(orgId!),
    enabled: !!orgId,
  });
}
