import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ManifestPending } from '../../components/ManifestPending';
import { USE_MOCK } from '../../config';
import { features, forms, tasks } from '../../mock/data';
import { useQueue } from '../../state/queue';
import { initialValue, SurveyField, type FieldValue } from './SurveyField';

type Props = NativeStackScreenProps<RootStackParamList, 'Survey'>;

export function SurveyScreen({ navigation, route }: Props) {
  if (!USE_MOCK) return <ManifestPending title="Relevamiento" onBack={() => navigation.goBack()} />;
  const { formId, featureId, taskId } = route.params;
  const form = forms[formId];
  const feature = featureId ? features[featureId] : undefined;
  const { enqueue } = useQueue();

  const [answers, setAnswers] = useState<Record<string, FieldValue>>(() => {
    const init: Record<string, FieldValue> = {};
    for (const f of form.fields) init[f.id] = initialValue(f);
    return init;
  });

  function setField(id: string, value: FieldValue) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  function save() {
    const photos = form.fields
      .filter((f) => f.type === 'image')
      .reduce((n, f) => n + (typeof answers[f.id] === 'number' ? (answers[f.id] as number) : 0), 0);
    enqueue({
      taskId: taskId ?? null,
      formId,
      title: feature?.label ?? tasks.find((t) => t.id === taskId)?.title ?? form.name,
      answers,
      latitude: -33.483,
      longitude: -57.951,
      photos,
    });
    navigation.goBack();
  }

  return (
    <Screen>
      <TopBar
        title={form.name}
        onBack={() => navigation.goBack()}
        right={
          <View className="flex-row items-center gap-1">
            <Ionicons name="location" size={13} color="#eafaf2" />
            <Text className="text-[10px] text-brand-50">GPS ✓</Text>
          </View>
        }
      />
      <ScrollView
        testID="survey-form"
        className="flex-1 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
      >
        {feature ? (
          <View className="mb-4 rounded-lg bg-brand-50 px-3 py-2.5">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="locate-outline" size={13} color="#1a5741" />
              <Text className="text-[12px] font-medium text-brand-800">{feature.label}</Text>
            </View>
            <Text className="mt-0.5 text-[11px] text-ink-500">
              {feature.attrs.map((a) => `${a.label}: ${a.value}`).join(' · ')}
            </Text>
          </View>
        ) : form.geometryMode === 'CapturePoint' ? (
          <View className="mb-4 flex-row items-center gap-2 rounded-lg bg-bronze-50 px-3 py-2.5">
            <Ionicons name="add-circle-outline" size={15} color="#8a5a10" />
            <Text className="text-[12px] text-bronze-600">Punto nuevo · se captura tu ubicación GPS</Text>
          </View>
        ) : null}

        {form.fields.map((field) => (
          <SurveyField
            key={field.id}
            field={field}
            value={answers[field.id]}
            onChange={(v) => setField(field.id, v)}
          />
        ))}

        <View className="mt-3">
          <PrimaryButton testID="survey-save" label="Guardar (offline)" icon="save-outline" onPress={save} />
        </View>
      </ScrollView>
    </Screen>
  );
}
