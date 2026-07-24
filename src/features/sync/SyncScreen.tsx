import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useQueue } from '../../state/queue';

export function SyncScreen() {
  const { drafts, pendingCount, syncAll, syncing } = useQueue();
  const [error, setError] = useState<string | null>(null);

  async function onSync() {
    setError(null);
    try {
      await syncAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo sincronizar.');
    }
  }

  return (
    <Screen>
      <TopBar title="Sincronización" icon="sync-outline" />

      <View className="px-4 pt-3">
        <View
          className={`flex-row items-center gap-2 rounded-xl px-3 py-2.5 ${
            pendingCount > 0 ? 'bg-bronze-50' : 'bg-brand-50'
          }`}
        >
          <Ionicons
            name={pendingCount > 0 ? 'cloud-upload-outline' : 'checkmark-circle-outline'}
            size={18}
            color={pendingCount > 0 ? '#8a5a10' : '#1a5741'}
          />
          <Text className={`text-[12px] ${pendingCount > 0 ? 'text-bronze-600' : 'text-brand-700'}`}>
            {pendingCount > 0
              ? `${pendingCount} relevamiento${pendingCount > 1 ? 's' : ''} sin sincronizar`
              : 'Todo sincronizado'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        {drafts.length === 0 ? (
          <View className="mt-16 items-center px-8">
            <Ionicons name="cloud-done-outline" size={34} color="#a9b5af" />
            <Text className="mt-3 text-center text-[13px] text-ink-500">
              Todavía no guardaste relevamientos. Los que cargues sin señal aparecen acá hasta subirse.
            </Text>
          </View>
        ) : (
          drafts.map((d) => (
            <Card key={d.clientId} className="mb-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-[13px] font-medium text-ink-800">{d.title}</Text>
                {d.status === 'synced' ? (
                  <Pill label="Subido" tone="green" icon="checkmark" />
                ) : (
                  <Pill label="En cola" tone="amber" icon="time-outline" />
                )}
              </View>
              <View className="mt-1.5 flex-row items-center gap-3">
                <View className="flex-row items-center gap-1">
                  <Ionicons name="image-outline" size={12} color="#7d8a84" />
                  <Text className="text-[11px] text-ink-500">{d.photos} fotos</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Ionicons name="location-outline" size={12} color="#7d8a84" />
                  <Text className="text-[11px] text-ink-500">GPS</Text>
                </View>
                <Text className="text-[10px] text-ink-400">{d.clientId.slice(0, 8)}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {pendingCount > 0 ? (
        <View className="border-t border-ink-200 bg-white px-4 pb-6 pt-3">
          {error ? (
            <View className="mb-2 flex-row items-center gap-2 rounded-lg bg-clay-50 px-3 py-2.5">
              <Ionicons name="alert-circle-outline" size={15} color="#a3312a" />
              <Text className="flex-1 text-[12px] text-clay-600">{error}</Text>
            </View>
          ) : null}
          <PrimaryButton
            label={syncing ? 'Sincronizando…' : `Sincronizar (${pendingCount})`}
            icon={syncing ? undefined : 'cloud-upload-outline'}
            onPress={onSync}
            disabled={syncing}
          />
        </View>
      ) : null}
    </Screen>
  );
}
