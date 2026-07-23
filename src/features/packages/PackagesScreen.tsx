import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import {
  hasUpdate,
  isDownloaded,
  myPackagesByOrg,
  packageTaskCount,
  projects,
  type FieldPackage,
} from '../../mock/data';

type Props = NativeStackScreenProps<RootStackParamList, 'Packages'>;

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

export function PackagesScreen({ navigation }: Props) {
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
