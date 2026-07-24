import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import { hasUpdate, isDownloaded, packages, projects, type FieldPackage } from '../../mock/data';
import { useQueue } from '../../state/queue';
import { useAuth } from '../auth/session';
import { useOrg } from '../core/orgContext';
import { API_BASE_URL, USE_MOCK } from '../../config';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const APP_VERSION = '0.1.0 (esqueleto)';

function sizeMb(label: string): number {
  const n = parseFloat(label);
  return Number.isFinite(n) ? n : 0;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-5">
      <Text className="mb-2 text-[10px] font-medium uppercase tracking-wide text-ink-400">{title}</Text>
      {children}
    </View>
  );
}

export function SettingsScreen({ navigation }: Props) {
  const [tick, setTick] = useState(0);
  const { pendingCount } = useQueue();
  const { user, mock, logout: signOut } = useAuth();
  const { orgs, activeOrgId, setActiveOrgId } = useOrg();
  const refresh = () => setTick((n) => n + 1);

  const downloaded = Object.values(packages).filter(isDownloaded);
  const storage = downloaded.reduce((mb, p) => mb + sizeMb(p.sizeLabel), 0);

  function logout() {
    const go = () => {
      void signOut();
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    };
    if (pendingCount > 0) {
      Alert.alert(
        'Relevamientos sin sincronizar',
        `Tenés ${pendingCount} relevamiento(s) en cola. Si cerrás sesión podrían perderse.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Cerrar sesión', style: 'destructive', onPress: go },
        ],
      );
    } else {
      go();
    }
  }

  function remove(pkg: FieldPackage) {
    pkg.installedVersion = null;
    refresh();
  }

  return (
    <Screen>
      <TopBar title="Ajustes" icon="settings-outline" onBack={() => navigation.goBack()} />
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 28 }}>
        <Section title="Cuenta">
          <Card>
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-50">
                <Ionicons name="person-outline" size={18} color="#1f6c4e" />
              </View>
              <View className="flex-1">
                <Text className="text-[13px] font-medium text-ink-800">{user?.email ?? 'Sin sesión'}</Text>
                <Text className="text-[11px] text-ink-500">
                  {mock ? 'Modo demo (datos de ejemplo)' : `Conectado a ${API_BASE_URL}`}
                </Text>
              </View>
            </View>
            <Pressable onPress={logout} className="mt-3 flex-row items-center gap-2 border-t border-ink-100 pt-3 active:opacity-60">
              <Ionicons name="log-out-outline" size={17} color="#a3312a" />
              <Text className="text-[13px] font-medium text-clay-600">Cerrar sesión</Text>
            </Pressable>
          </Card>
        </Section>

        {!USE_MOCK && orgs.length > 0 ? (
          <Section title="Organización">
            {orgs.map((o) => (
              <Card key={o.id} className="mb-2">
                <Pressable
                  onPress={() => setActiveOrgId(o.id)}
                  className="flex-row items-center gap-3 active:opacity-60"
                >
                  <Ionicons
                    name={o.id === activeOrgId ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={o.id === activeOrgId ? '#1f6c4e' : '#a9b5af'}
                  />
                  <Text className="text-[13px] text-ink-800">{o.name}</Text>
                </Pressable>
              </Card>
            ))}
          </Section>
        ) : null}

        {USE_MOCK ? (
        <Section title={`Paquetes en el teléfono · ${storage.toFixed(0)} MB`}>
          {downloaded.length === 0 ? (
            <Text className="text-[12px] text-ink-400">No hay paquetes descargados.</Text>
          ) : (
            downloaded.map((pkg) => (
              <Card key={pkg.id} className="mb-2">
                <View className="flex-row items-center gap-2">
                  <Ionicons name="cube-outline" size={16} color="#1f6c4e" />
                  <View className="flex-1">
                    <Text className="text-[13px] font-medium text-ink-800">{pkg.name}</Text>
                    <Text className="text-[11px] text-ink-500">
                      {projects[pkg.projectId]?.name} · v{pkg.installedVersion} · {pkg.sizeLabel}
                    </Text>
                  </View>
                  <Pressable onPress={() => remove(pkg)} hitSlop={8} className="p-1">
                    <Ionicons name="trash-outline" size={17} color="#a3312a" />
                  </Pressable>
                </View>
                {hasUpdate(pkg) ? (
                  <Pressable
                    onPress={() => navigation.navigate('PackageDownload', { packageId: pkg.id })}
                    className="mt-2 flex-row items-center gap-1.5 self-start"
                  >
                    <Pill label={`Actualizar a v${pkg.version}`} tone="amber" icon="arrow-up-circle-outline" />
                  </Pressable>
                ) : null}
              </Card>
            ))
          )}
        </Section>
        ) : null}

        <Section title="Acerca de">
          <Card>
            <View className="flex-row items-center justify-between">
              <Text className="text-[13px] text-ink-700">Tero Campo</Text>
              <Text className="text-[12px] text-ink-500">{APP_VERSION}</Text>
            </View>
          </Card>
        </Section>
      </ScrollView>
    </Screen>
  );
}
