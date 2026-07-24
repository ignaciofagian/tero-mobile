import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { Card } from '../../components/Card';
import { Pill } from '../../components/Pill';
import { ManifestPending } from '../../components/ManifestPending';
import { USE_MOCK } from '../../config';
import { forms, packages, type Form, type FormGeometryMode } from '../../mock/data';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Relevar'>,
  NativeStackScreenProps<RootStackParamList>
>;

const MODE: Record<FormGeometryMode, { label: string; icon: keyof typeof Ionicons.glyphMap; hint: string }> = {
  TargetFeature: { label: 'Sobre un elemento', icon: 'locate-outline', hint: 'Elegís de una capa' },
  CapturePoint: { label: 'Punto nuevo', icon: 'add-circle-outline', hint: 'Creás dónde estés' },
  None: { label: 'Ficha', icon: 'document-outline', hint: 'Sin ubicación' },
};

export function RelevarScreen({ navigation, route }: Props) {
  if (!USE_MOCK) return <ManifestPending title="Relevar" />;
  const { packageId } = route.params;
  const pkg = packages[packageId];

  function start(form: Form) {
    if (form.geometryMode === 'TargetFeature') {
      navigation.navigate('MapPick', { packageId, formId: form.id });
    } else {
      navigation.navigate('Survey', { packageId, formId: form.id });
    }
  }

  return (
    <Screen>
      <TopBar title="Relevar" icon="add-circle-outline" />
      <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 24 }}>
        <Text className="mb-3 text-[12px] text-ink-500">
          Formularios del paquete. Elegí uno para arrancar un relevamiento nuevo.
        </Text>
        {pkg.formIds.map((formId) => {
          const form = forms[formId];
          const m = MODE[form.geometryMode];
          return (
            <Card key={form.id} onPress={() => start(form)} className="mb-2">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-lg bg-brand-50">
                  <Ionicons name={m.icon} size={18} color="#1f6c4e" />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-medium text-ink-800">{form.name}</Text>
                  <Text className="text-[11px] text-ink-500">{m.hint}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#a9b5af" />
              </View>
              <View className="mt-2">
                <Pill label={m.label} tone="gray" icon={m.icon} />
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
