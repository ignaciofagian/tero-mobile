import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ManifestPending } from '../../components/ManifestPending';
import { USE_MOCK } from '../../config';
import { features, forms, packages } from '../../mock/data';
import { MapLibreView } from './MapLibreView';
import { packageMapFeatures } from './packageFeatures';

type Props = NativeStackScreenProps<RootStackParamList, 'MapPick'>;

/**
 * Modo selección: el mapa se adapta al formulario TargetFeature — resalta su
 * capa objetivo (el resto queda de fondo) y elegís el elemento a relevar.
 */
export function MapPickScreen({ navigation, route }: Props) {
  if (!USE_MOCK) return <ManifestPending title="Elegir elemento" onBack={() => navigation.goBack()} />;
  const { packageId, formId } = route.params;
  const pkg = packages[packageId];
  const form = forms[formId];
  const layer = pkg.layers.find((l) => l.id === form.targetLayerId);
  const mapFeatures = useMemo(() => packageMapFeatures(pkg), [pkg]);

  const [selectedId, setSelectedId] = useState<string | undefined>();
  const selected = selectedId ? features[selectedId] : undefined;

  return (
    <Screen>
      <TopBar title={form.name} icon="locate-outline" onBack={() => navigation.goBack()} />

      <View className="flex-row items-center gap-2 border-b border-ink-200 bg-white px-4 py-2">
        <Ionicons name="hand-left-outline" size={14} color="#7d8a84" />
        <Text className="flex-1 text-[12px] text-ink-500">
          Elegí el elemento en <Text className="font-medium text-ink-700">{layer?.name}</Text>
        </Text>
      </View>

      <View className="flex-1">
        <MapLibreView
          features={mapFeatures}
          visibleLayerIds={pkg.layers.map((l) => l.id)}
          highlightLayerId={form.targetLayerId}
          selectedId={selectedId}
          gps={[-57.951, -33.483]}
          onSelectFeature={setSelectedId}
        />
      </View>

      {selected ? (
        <View className="border-t border-ink-200 bg-white px-4 pb-5 pt-3">
          <Text className="text-[14px] font-medium text-ink-800">{selected.label}</Text>
          <Text className="mb-3 mt-1 text-[12px] text-ink-500">
            {selected.attrs.slice(0, 3).map((a) => `${a.label}: ${a.value}`).join(' · ')}
          </Text>
          <PrimaryButton
            label="Relevar acá"
            icon="create-outline"
            onPress={() => navigation.replace('Survey', { packageId, formId, featureId: selected.id })}
          />
        </View>
      ) : null}
    </Screen>
  );
}
