import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import { USE_MOCK } from '../../config';
import { useOrg } from '../core/orgContext';
import { useMyPackages } from '../field/queries';
import {
  hasUpdate,
  isDownloaded,
  myPackagesByOrg,
  packageTaskCount,
  projects,
  type FieldPackage,
} from '../../mock/data';

type Props = NativeStackScreenProps<RootStackParamList, 'Packages'>;

export function PackagesScreen(props: Props) {
  return USE_MOCK ? <MockPackages {...props} /> : <LivePackages {...props} />;
}

// --- Backend real: GET /api/field/packages/mine en la organización activa. ---

function LivePackages({ navigation }: Props) {
  const { orgs, activeOrgId, activeOrg, setActiveOrgId, loading: orgLoading, error: orgError } = useOrg();
  const { data, isLoading, error, refetch } = useMyPackages(activeOrgId);
  const [switcher, setSwitcher] = useState(false);

  function open(packageId: string) {
    navigation.navigate('PackageTabs', { packageId, screen: 'Tareas', params: { packageId } });
  }

  const loading = orgLoading || (!!activeOrgId && isLoading);
  const message = orgError ?? (error instanceof Error ? error.message : null);

  return (
    <Screen>
      <TopBar
        title="Mis paquetes"
        icon="cube-outline"
        right={
          <View className="flex-row items-center gap-4">
            <Pressable onPress={() => refetch()} hitSlop={8} accessibilityLabel="Actualizar">
              <Ionicons name="refresh" size={18} color="#eafaf2" />
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Settings')} hitSlop={8} accessibilityLabel="Ajustes">
              <Ionicons name="settings-outline" size={18} color="#eafaf2" />
            </Pressable>
          </View>
        }
      />

      {/* Organización activa (el header X-Organization-Id de todas las rutas). */}
      {activeOrg ? (
        <Pressable
          onPress={() => orgs.length > 1 && setSwitcher(true)}
          className="flex-row items-center gap-1.5 border-b border-ink-100 bg-white px-4 py-2"
        >
          <Ionicons name="business-outline" size={13} color="#7d8a84" />
          <Text className="flex-1 text-[12px] text-ink-600">{activeOrg.name}</Text>
          {orgs.length > 1 ? <Text className="text-[11px] text-brand-700">cambiar</Text> : null}
        </Pressable>
      ) : null}

      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        {message ? (
          <View className="mt-16 items-center px-8">
            <Ionicons name="cloud-offline-outline" size={34} color="#a9b5af" />
            <Text className="mt-3 text-center text-[13px] text-ink-500">{message}</Text>
          </View>
        ) : loading ? (
          <View className="mt-20 items-center">
            <ActivityIndicator color="#1f6c4e" />
          </View>
        ) : !data || data.length === 0 ? (
          <View className="mt-16 items-center px-8">
            <Ionicons name="cube-outline" size={34} color="#a9b5af" />
            <Text className="mt-3 text-center text-[13px] text-ink-500">
              No hay paquetes publicados con tareas asignadas en esta organización.
            </Text>
          </View>
        ) : (
          <View className="mb-4">
            {activeOrg ? (
              <Text className="mb-2 text-[10px] font-medium uppercase tracking-wide text-ink-400">
                {activeOrg.name}
              </Text>
            ) : null}
            {data.map((pkg) => (
              <Card key={pkg.id} className="mb-2" onPress={() => open(pkg.id)}>
                <View className="flex-row items-center gap-2">
                  <Ionicons name="cube-outline" size={16} color="#1f6c4e" />
                  <Text className="flex-1 text-[14px] font-medium text-ink-800">{pkg.name}</Text>
                  <Text className="text-[10px] text-ink-400">v{pkg.version}</Text>
                </View>
                {pkg.description ? (
                  <Text className="mt-0.5 text-[11px] text-ink-500">{pkg.description}</Text>
                ) : null}
                <View className="mt-2 flex-row items-center justify-between">
                  <Pill label="abrir" tone="green" icon="arrow-forward-circle-outline" />
                  <Text className="text-[10px] text-ink-400">
                    publicado {new Date(pkg.publishedOnUtc).toLocaleDateString()}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Selector de organización (identidad cross-org). */}
      <Modal visible={switcher} transparent animationType="fade" onRequestClose={() => setSwitcher(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setSwitcher(false)}>
          <Pressable className="rounded-t-2xl bg-white pb-6 pt-2" onPress={() => {}}>
            <View className="mb-1 items-center py-2">
              <View className="h-1 w-10 rounded-full bg-ink-200" />
            </View>
            <Text className="px-4 pb-1 pt-1 text-[12px] text-ink-400">Organización</Text>
            {orgs.map((o) => (
              <Pressable
                key={o.id}
                onPress={() => {
                  setActiveOrgId(o.id);
                  setSwitcher(false);
                }}
                className="flex-row items-center gap-3 px-4 py-3.5 active:bg-ink-50"
              >
                <Ionicons
                  name={o.id === activeOrgId ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={o.id === activeOrgId ? '#1f6c4e' : '#a9b5af'}
                />
                <Text className="text-[14px] text-ink-800">{o.name}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

// --- Modo demo: datos de ejemplo, sin red (comportamiento original). ---

function Action({ icon, label, tone, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; tone?: 'danger'; onPress: () => void }) {
  const color = tone === 'danger' ? '#a3312a' : '#1f6c4e';
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 px-4 py-3.5 active:bg-ink-50">
      <Ionicons name={icon} size={18} color={color} />
      <Text className="text-[14px]" style={{ color: tone === 'danger' ? '#a3312a' : '#1f2622' }}>
        {label}
      </Text>
    </Pressable>
  );
}

function MockPackages({ navigation }: Props) {
  const [tick, setTick] = useState(0);
  const [menuPkg, setMenuPkg] = useState<FieldPackage | null>(null);
  const groups = myPackagesByOrg();
  const refresh = () => setTick((n) => n + 1);

  function open(pkg: FieldPackage) {
    if (isDownloaded(pkg)) {
      navigation.navigate('PackageTabs', { packageId: pkg.id, screen: 'Tareas', params: { packageId: pkg.id } });
    } else {
      navigation.navigate('PackageDownload', { packageId: pkg.id });
    }
  }

  function remove(pkg: FieldPackage) {
    pkg.installedVersion = null;
    setMenuPkg(null);
    refresh();
  }

  function download(pkg: FieldPackage) {
    setMenuPkg(null);
    navigation.navigate('PackageDownload', { packageId: pkg.id });
  }

  return (
    <Screen>
      <TopBar
        title="Mis paquetes"
        icon="cube-outline"
        right={
          <View className="flex-row items-center gap-4">
            <Pressable onPress={refresh} hitSlop={8}>
              <Ionicons name="refresh" size={18} color="#eafaf2" />
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Settings')} hitSlop={8} accessibilityLabel="Ajustes">
              <Ionicons name="settings-outline" size={18} color="#eafaf2" />
            </Pressable>
          </View>
        }
      />
      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        {groups.map(({ org, items }) => (
          <View key={org.id} className="mb-4">
            <Text className="mb-2 text-[10px] font-medium uppercase tracking-wide text-ink-400">{org.name}</Text>
            {items.map((pkg) => {
              const pending = packageTaskCount(pkg.id);
              const downloaded = isDownloaded(pkg);
              const update = hasUpdate(pkg);
              return (
                <Card key={pkg.id} className="mb-2">
                  <Pressable onPress={() => open(pkg)}>
                    <View className="flex-row items-center gap-2">
                      <Ionicons
                        name={projects[pkg.projectId]?.icon as keyof typeof Ionicons.glyphMap}
                        size={16}
                        color="#1f6c4e"
                      />
                      <Text className="flex-1 text-[14px] font-medium text-ink-800">{pkg.name}</Text>
                      {downloaded ? (
                        <Pressable onPress={() => setMenuPkg(pkg)} hitSlop={8} className="px-1">
                          <Ionicons name="ellipsis-horizontal" size={18} color="#7d8a84" />
                        </Pressable>
                      ) : (
                        <Text className="text-[10px] text-ink-400">v{pkg.version}</Text>
                      )}
                    </View>
                    <Text className="mt-0.5 text-[11px] text-ink-500">{projects[pkg.projectId]?.name}</Text>
                    <View className="mt-2 flex-row items-center justify-between">
                      <Pill label={pending > 0 ? `${pending} tareas` : 'sin tareas'} tone={pending > 3 ? 'amber' : 'gray'} />
                      {update ? (
                        <Pill label={`Actualizar a v${pkg.version}`} tone="amber" icon="arrow-up-circle-outline" />
                      ) : downloaded ? (
                        <Pill label={`descargado v${pkg.installedVersion}`} tone="green" icon="checkmark-circle-outline" />
                      ) : (
                        <Pill label={`descargar · ${pkg.sizeLabel}`} tone="amber" icon="download-outline" />
                      )}
                    </View>
                  </Pressable>
                </Card>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {/* Menú de gestión del paquete. */}
      <Modal visible={menuPkg !== null} transparent animationType="fade" onRequestClose={() => setMenuPkg(null)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setMenuPkg(null)}>
          <Pressable className="rounded-t-2xl bg-white pb-6 pt-2" onPress={() => {}}>
            <View className="mb-1 items-center py-2">
              <View className="h-1 w-10 rounded-full bg-ink-200" />
            </View>
            {menuPkg ? (
              <>
                <Text className="px-4 pb-1 pt-1 text-[12px] text-ink-400">{menuPkg.name}</Text>
                {hasUpdate(menuPkg) ? (
                  <Action icon="arrow-up-circle-outline" label={`Actualizar a v${menuPkg.version}`} onPress={() => download(menuPkg)} />
                ) : null}
                <Action icon="cloud-download-outline" label="Redescargar" onPress={() => download(menuPkg)} />
                <Action icon="trash-outline" label="Eliminar del teléfono" tone="danger" onPress={() => remove(menuPkg)} />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
