import React, { useState } from 'react';
import { Modal, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FormField } from '../../mock/data';

export type FieldValue = string | boolean | number;

interface FieldProps {
  field: FormField;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
}

function Label({ field }: { field: FormField }) {
  return (
    <Text className="mb-1 text-[11px] text-ink-500">
      {field.label}
      {field.required ? <Text className="text-clay-600"> *</Text> : null}
    </Text>
  );
}

/** Select/radio: abre una hoja con las opciones y actualiza el valor. */
function SelectField({ field, value, onChange }: FieldProps) {
  const [open, setOpen] = useState(false);
  const current = typeof value === 'string' ? value : '';
  return (
    <View className="mb-3">
      <Label field={field} />
      <Pressable
        testID={`field-${field.id}`}
        onPress={() => setOpen(true)}
        className="flex-row items-center justify-between rounded-lg border border-ink-200 bg-white px-3 py-2.5 active:bg-ink-50"
      >
        <Text className={`text-[13px] ${current ? 'text-ink-800' : 'text-ink-400'}`}>{current || 'Elegir…'}</Text>
        <Ionicons name="chevron-down" size={15} color="#7d8a84" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable className="rounded-t-2xl bg-white pb-6 pt-2" onPress={() => {}}>
            <View className="mb-1 items-center py-2">
              <View className="h-1 w-10 rounded-full bg-ink-200" />
            </View>
            <Text className="px-4 pb-2 text-[12px] text-ink-400">{field.label}</Text>
            {(field.options ?? []).map((opt) => {
              const selected = opt === current;
              return (
                <Pressable
                  key={opt}
                  testID={`option-${field.id}-${opt}`}
                  onPress={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className="flex-row items-center justify-between px-4 py-3.5 active:bg-ink-50"
                >
                  <Text className={`text-[14px] ${selected ? 'font-medium text-brand-700' : 'text-ink-800'}`}>{opt}</Text>
                  {selected ? <Ionicons name="checkmark" size={18} color="#1f6c4e" /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function TextField({ field, value, onChange }: FieldProps) {
  const multiline = field.type === 'textarea';
  const numeric = field.type === 'number';
  return (
    <View className="mb-3">
      <Label field={field} />
      <View className="flex-row items-center rounded-lg border border-ink-200 bg-white px-3">
        <TextInput
          testID={`field-${field.id}`}
          value={String(value ?? '')}
          onChangeText={onChange}
          placeholder={field.type === 'date' ? 'dd/mm/aaaa' : '—'}
          placeholderTextColor="#a9b5af"
          keyboardType={numeric ? 'numeric' : 'default'}
          multiline={multiline}
          className="flex-1 py-2.5 text-[13px] text-ink-800"
          style={multiline ? { minHeight: 64, textAlignVertical: 'top' } : undefined}
        />
        {field.unit ? <Text className="pl-2 text-[12px] text-ink-400">{field.unit}</Text> : null}
      </View>
    </View>
  );
}

function ToggleField({ field, value, onChange }: FieldProps) {
  const on = value === true;
  return (
    <View className="mb-3 flex-row items-center justify-between rounded-lg border border-ink-200 bg-white px-3 py-2.5">
      <Label field={field} />
      <Switch
        testID={`field-${field.id}`}
        value={on}
        onValueChange={onChange}
        trackColor={{ true: '#1f6c4e', false: '#cdd8d2' }}
        thumbColor="#ffffff"
      />
    </View>
  );
}

/** Fotos (esqueleto): suma/quita miniaturas mock; la cámara real llega en la Fase 3. */
function PhotoField({ field, value, onChange }: FieldProps) {
  const count = typeof value === 'number' ? value : 0;
  return (
    <View className="mb-3">
      <Label field={field} />
      <View className="flex-row flex-wrap gap-2">
        {Array.from({ length: count }).map((_, i) => (
          <Pressable
            key={i}
            testID={`field-${field.id}-photo-${i}`}
            onPress={() => onChange(Math.max(0, count - 1))}
            className="h-10 w-10 items-center justify-center rounded-lg bg-ink-200"
          >
            <Ionicons name="image-outline" size={18} color="#5a655f" />
          </Pressable>
        ))}
        <Pressable
          testID={`field-${field.id}-add`}
          onPress={() => onChange(count + 1)}
          className="h-10 w-10 items-center justify-center rounded-lg border border-dashed border-ink-300"
        >
          <Ionicons name="camera-outline" size={18} color="#1f6c4e" />
        </Pressable>
      </View>
    </View>
  );
}

function SignatureField({ field, value, onChange }: FieldProps) {
  const signed = value === true;
  return (
    <View className="mb-3">
      <Label field={field} />
      <Pressable
        testID={`field-${field.id}`}
        onPress={() => onChange(!signed)}
        className={`h-16 items-center justify-center rounded-lg border border-dashed ${
          signed ? 'border-brand-400 bg-brand-50' : 'border-ink-300 bg-white'
        }`}
      >
        <Ionicons name={signed ? 'checkmark-circle' : 'pencil-outline'} size={18} color={signed ? '#1f6c4e' : '#a9b5af'} />
        <Text className={`mt-1 text-[11px] ${signed ? 'text-brand-700' : 'text-ink-400'}`}>
          {signed ? 'Firmado (tocar para deshacer)' : 'Tocar para firmar'}
        </Text>
      </Pressable>
    </View>
  );
}

export function SurveyField(props: FieldProps) {
  switch (props.field.type) {
    case 'select':
    case 'radio':
      return <SelectField {...props} />;
    case 'boolean':
    case 'checkbox':
      return <ToggleField {...props} />;
    case 'image':
      return <PhotoField {...props} />;
    case 'signature':
      return <SignatureField {...props} />;
    default:
      return <TextField {...props} />;
  }
}

/** Valor inicial de un campo (los select/text arrancan del ejemplo del mock). */
export function initialValue(field: FormField): FieldValue {
  if (field.type === 'image') return 0;
  if (field.type === 'boolean' || field.type === 'checkbox' || field.type === 'signature') return false;
  return field.sample ?? '';
}
