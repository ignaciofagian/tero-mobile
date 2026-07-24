import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Pill } from '../../components/Pill';
import { ManifestPending } from '../../components/ManifestPending';
import { USE_MOCK } from '../../config';
import { features, forms, packages } from '../../mock/data';
import { MapLibreView } from './MapLibreView';
import { packageMapFeatures } from './packageFeatures';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Mapa'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function FieldMapScreen({ navigation, route }: Props) {
  if (!USE_MOCK) return <ManifestPending title="Mapa de campo" />;
  const { packageId } = route.params;
  const pkg = packages[packageId];
  const mapFeatures = useMemo(() => packageMapFeatures(pkg), [pkg]);

  const [visible, setVisible] = useState<string[]>(pkg.layers.map((l) => l.id));
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [capturing, setCapturing] = useState(false);

  const selected = selectedId ? features[selectedId] : undefined;
  const captureForm = pkg.formIds.map((id) => forms[id]).find((f) => f.geometryMode === 'CapturePoint');
  const targetForm = pkg.formIds
    .map((id) => forms[id])
    .find((f) => f.geometryMode === 'TargetFeature' && f.targetLayerId === selected?.layerId);

  function toggleLayer(id: string) {
    setVisible((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  return (
    <Screen>
      <TopBar title="Mapa de campo" icon="map-outline" />

      {/* Toggle de capas (leyenda + visibilidad). */}
      <View className="border-b border-ink-200 bg-white px-3 py-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {pkg.layers.map((layer) => {
            const on = visible.includes(layer.id);
            const dotColor = layer.role === 'Operational' ? '#1f6c4e' : '#3d7fa6';
            return (
              <Pressable
                key={layer.id}
                onPress={() => toggleLayer(layer.id)}
                className={`flex-row items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                  on ? 'border-ink-300 bg-ink-50' : 'border-ink-200 bg-white opacity-45'
                }`}
              >
                <View className="h-2 w-2 rounded-full" style={{ backgroundColor: dotColor }} />
                <Text className="text-[11px] text-ink-700">{layer.name}</Text>
                <Ionicons name={on ? 'eye-outline' : 'eye-off-outline'} size={12} color="#7d8a84" />
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View className="flex-1">
        <MapLibreView
          features={mapFeatures}
          visibleLayerIds={visible}
          selectedId={selectedId}
          captureMode={capturing}
          gps={[-57.951, -33.483]}
          onSelectFeature={(id) => {
            setSelectedId(id);
            setCapturing(false);
          }}
          onPickPoint={() => {
            setCapturing(false);
            if (captureForm) navigation.navigate('Survey', { packageId, formId: captureForm.id });
          }}
        />

        {/* Banner de captura. */}
        {capturing ? (
          <View className="absolute left-3 right-3 top-3 flex-row items-center gap-2 rounded-lg bg-bronze-600 px-3 py-2">
            <Ionicons name="hand-left-outline" size={15} color="#fff" />
            <Text className="flex-1 text-[12px] text-white">Tocá el mapa para marcar el punto</Text>
            <Text className="text-[12px] font-medium text-white" onPress={() => setCapturing(false)}>
              Cancelar
            </Text>
          </View>
        ) : null}

        {/* + Punto nuevo (CapturePoint). */}
        {captureForm && !capturing && !selected ? (
          <View className="absolute bottom-4 right-4">
            <Pressable onPress={() => setCapturing(true)} className="flex-row items-center gap-1.5 rounded-full bg-brand-600 px-4 py-3">
              <Ionicons name="add" size={18} color="#fff" />
              <Text className="text-[13px] font-medium text-white">Punto nuevo</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Panel del elemento seleccionado. */}
      {selected ? (
        <View className="border-t border-ink-200 bg-white px-4 pb-5 pt-3">
          <View className="flex-row items-center justify-between">
            <Text className="flex-1 text-[14px] font-medium text-ink-800">{selected.label}</Text>
            <Pressable onPress={() => setSelectedId(undefined)} hitSlop={8}>
              <Ionicons name="close" size={18} color="#7d8a84" />
            </Pressable>
          </View>
          <View className="mb-3 mt-1 flex-row flex-wrap items-center gap-x-3 gap-y-1">
            {selected.attrs.slice(0, 4).map((a) => (
              <Text key={a.label} className="text-[12px] text-ink-500">
                <Text className="text-ink-400">{a.label}: </Text>
                {a.value}
              </Text>
            ))}
          </View>
          {targetForm ? (
            <PrimaryButton
              label={`Relevar: ${targetForm.name}`}
              icon="create-outline"
              onPress={() => navigation.navigate('Survey', { packageId, formId: targetForm.id, featureId: selected.id })}
            />
          ) : (
            <Text className="text-[11px] text-ink-400">Sin formulario para esta capa en el paquete.</Text>
          )}
        </View>
      ) : null}
    </Screen>
  );
}
