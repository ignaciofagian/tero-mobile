import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import { USE_MOCK } from '../../config';
import { useOrg } from '../core/orgContext';
import { useMyTasks } from '../field/queries';
import { forms, packages, tasks, type Task, type TaskStatus } from '../../mock/data';
import { useQueue } from '../../state/queue';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Tareas'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function TasksScreen(props: Props) {
  return USE_MOCK ? <MockTasks {...props} /> : <LiveTasks {...props} />;
}

// --- Backend real: GET /api/field/tasks/mine (tareas abiertas del usuario). ---

/** Etiqueta del estado del backend (FieldTaskStatus). tasks/mine trae "Assigned". */
const LIVE_STATUS: Record<string, { label: string; tone: 'green' | 'amber' | 'gray'; icon?: keyof typeof Ionicons.glyphMap }> = {
  Assigned: { label: 'Pendiente', tone: 'amber' },
  Completed: { label: 'Completada', tone: 'green', icon: 'checkmark' },
};

function LiveTasks({ navigation, route }: Props) {
  const { packageId } = route.params;
  const { activeOrgId } = useOrg();
  const { data, isLoading, error } = useMyTasks(activeOrgId);

  const myTasks = (data ?? []).filter((t) => t.packageId === packageId);
  const message = error instanceof Error ? error.message : null;

  return (
    <Screen>
      <TopBar title="Mis tareas" icon="checkbox-outline" />
      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        {message ? (
          <View className="mt-16 items-center px-8">
            <Ionicons name="cloud-offline-outline" size={30} color="#a9b5af" />
            <Text className="mt-3 text-center text-[13px] text-ink-500">{message}</Text>
          </View>
        ) : isLoading ? (
          <View className="mt-20 items-center">
            <ActivityIndicator color="#1f6c4e" />
          </View>
        ) : myTasks.length === 0 ? (
          <Text className="mt-10 text-center text-[13px] text-ink-400">No hay tareas asignadas en este paquete.</Text>
        ) : (
          myTasks.map((task) => {
            const s = LIVE_STATUS[task.status] ?? { label: task.status, tone: 'gray' as const };
            return (
              <Card
                key={task.id}
                className="mb-2"
                onPress={() =>
                  navigation.navigate('Survey', {
                    packageId,
                    formId: task.formId,
                    taskId: task.id,
                    featureId: task.featureId ?? undefined,
                  })
                }
              >
                <View className="flex-row items-center justify-between">
                  <Text className="flex-1 text-[14px] font-medium text-ink-800">{task.title}</Text>
                  <Pill label={s.label} tone={s.tone} icon={s.icon} />
                </View>
                {task.dueOnUtc ? (
                  <View className="mt-1.5 flex-row items-center gap-1.5">
                    <Ionicons name="time-outline" size={13} color="#7d8a84" />
                    <Text className="text-[12px] text-ink-500">
                      vence {new Date(task.dueOnUtc).toLocaleDateString()}
                    </Text>
                  </View>
                ) : null}
              </Card>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

// --- Modo demo: datos de ejemplo (comportamiento original). ---

const STATUS: Record<TaskStatus, { label: string; tone: 'green' | 'amber' | 'gray'; icon?: keyof typeof Ionicons.glyphMap }> = {
  pending: { label: 'Pendiente', tone: 'gray' },
  in_progress: { label: 'En curso', tone: 'amber' },
  synced: { label: 'Sincroniz.', tone: 'green', icon: 'checkmark' },
};

type StatusFilter = 'all' | TaskStatus;
const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'in_progress', label: 'En curso' },
  { key: 'synced', label: 'Sincronizadas' },
];

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-full border px-3 py-1 ${active ? 'border-brand-600 bg-brand-50' : 'border-ink-200 bg-white'}`}
    >
      <Text className={`text-[11px] ${active ? 'font-medium text-brand-700' : 'text-ink-500'}`}>{label}</Text>
    </Pressable>
  );
}

function MockTasks({ navigation, route }: Props) {
  const { packageId } = route.params;
  const { drafts } = useQueue();
  const pkg = packages[packageId];

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [formFilter, setFormFilter] = useState<string>('all');

  // El filtro por formulario solo tiene sentido si el paquete tiene 2+ formularios.
  const multiForm = pkg.formIds.length > 1;

  function effectiveStatus(task: Task): TaskStatus {
    const draft = drafts.find((d) => d.taskId === task.id);
    if (draft) return draft.status === 'synced' ? 'synced' : 'in_progress';
    return task.status;
  }

  const myTasks = tasks
    .filter((t) => t.packageId === packageId)
    .filter((t) => formFilter === 'all' || t.formId === formFilter)
    .filter((t) => statusFilter === 'all' || effectiveStatus(t) === statusFilter);

  return (
    <Screen>
      <TopBar title="Mis tareas" icon="checkbox-outline" />

      <View className="border-b border-ink-200 bg-white">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 10 }}>
          {STATUS_FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} active={statusFilter === f.key} onPress={() => setStatusFilter(f.key)} />
          ))}
        </ScrollView>
        {multiForm ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 10, paddingBottom: 10 }}
          >
            <Chip label="Todos" active={formFilter === 'all'} onPress={() => setFormFilter('all')} />
            {pkg.formIds.map((id) => (
              <Chip key={id} label={forms[id].name} active={formFilter === id} onPress={() => setFormFilter(id)} />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        {myTasks.length === 0 ? (
          <Text className="mt-10 text-center text-[13px] text-ink-400">No hay tareas con ese filtro.</Text>
        ) : (
          myTasks.map((task) => {
            const status = effectiveStatus(task);
            const s = STATUS[status];
            const form = forms[task.formId];
            return (
              <Card
                key={task.id}
                className={`mb-2 ${status === 'synced' ? 'opacity-70' : ''}`}
                onPress={() =>
                  navigation.navigate('Survey', {
                    packageId,
                    formId: task.formId,
                    taskId: task.id,
                    featureId: task.featureId ?? undefined,
                  })
                }
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-[14px] font-medium text-ink-800">{task.title}</Text>
                  <Pill label={s.label} tone={s.tone} icon={s.icon} />
                </View>
                <View className="mt-1.5 flex-row items-center gap-1.5">
                  <Ionicons name="document-text-outline" size={13} color="#7d8a84" />
                  <Text className="text-[12px] text-ink-500">
                    {form.name}
                    {task.dueLabel ? ` · ${task.dueLabel}` : ''}
                  </Text>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}
