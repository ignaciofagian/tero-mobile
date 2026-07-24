import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { ManifestPending } from '../../components/ManifestPending';
import { USE_MOCK } from '../../config';
import { packages, projects } from '../../mock/data';

type Props = NativeStackScreenProps<RootStackParamList, 'PackageDownload'>;

function Row({ icon, label, sub, done }: { icon: keyof typeof Ionicons.glyphMap; label: string; sub?: string; done: boolean }) {
  return (
    <View className="mb-2 flex-row items-center justify-between">
      <View className="flex-1 flex-row items-center gap-2">
        <Ionicons name={icon} size={16} color="#1f6c4e" />
        <Text className="text-[13px] text-ink-700">{label}</Text>
        {sub ? <Text className="text-[11px] text-ink-400">{sub}</Text> : null}
      </View>
      <Ionicons name={done ? 'checkmark' : 'ellipsis-horizontal'} size={16} color={done ? '#1f6c4e' : '#a9b5af'} />
    </View>
  );
}

export function PackageDownloadScreen({ navigation, route }: Props) {
  if (!USE_MOCK) return <ManifestPending title="Descargar paquete" onBack={() => navigation.goBack()} />;
  const pkg = packages[route.params.packageId];
  const project = projects[pkg.projectId];
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? (clearInterval(timer), 100) : Math.min(100, prev + 7)));
    }, 170);
    return () => clearInterval(timer);
  }, []);

  const done = progress >= 100;
  const featureCount = pkg.layers.reduce((n, l) => n + l.featureIds.length, 0);

  // Al terminar entra solo: no hay "modo offline" a elegir. Si hay conexión se
  // usa; si no, el paquete descargado deja trabajar igual.
  useEffect(() => {
    if (!done) return;
    pkg.installedVersion = pkg.version;
    const t = setTimeout(() => {
      navigation.replace('PackageTabs', {
        packageId: pkg.id,
        screen: 'Tareas',
        params: { packageId: pkg.id },
      });
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <Screen>
      <TopBar title="Descargar paquete" icon="cloud-download-outline" onBack={() => navigation.goBack()} />
      <View className="flex-1 px-5 pt-4">
        <Card className="mb-4 items-center py-4">
          <Ionicons name="cube-outline" size={28} color="#1f6c4e" />
          <Text className="mt-1 text-[14px] font-medium text-ink-800">{pkg.name}</Text>
          <Text className="mt-0.5 text-[11px] text-ink-500">
            {project?.name} · v{pkg.version} · {pkg.sizeLabel}
          </Text>
        </Card>

        <Text className="mb-2 text-[10px] font-medium uppercase tracking-wide text-ink-400">
          Manifiesto (config)
        </Text>
        <Row icon="documents-outline" label="Formularios" sub={`${pkg.formIds.length}`} done={progress > 20} />
        <Row
          icon="layers-outline"
          label="Capas"
          sub={`${pkg.layers.filter((l) => l.role === 'Operational').length} oper · ${pkg.layers.filter((l) => l.role === 'Reference').length} ref`}
          done={progress > 40}
        />
        <Row icon="map-outline" label="Mapa base + área" sub={pkg.workAreaLabel} done={progress > 55} />

        <Text className="mb-2 mt-3 text-[10px] font-medium uppercase tracking-wide text-ink-400">
          Datos de capas (se cachean)
        </Text>
        <Row icon="pin-outline" label="Features de las capas" sub={`${featureCount}`} done={done} />

        <View className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-200">
          <View className="h-full rounded-full bg-brand-600" style={{ width: `${progress}%` }} />
        </View>
        <Text className="mt-2 text-center text-[11px] text-ink-500">
          {done ? 'Descargado · abriendo…' : `Descargando… ${progress}%`}
        </Text>
      </View>
    </Screen>
  );
}
