import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FieldProps {
  label: string;
  value?: string;
  placeholder?: string;
  required?: boolean;
  /** Muestra un chevron a la derecha (selects). */
  chevron?: boolean;
}

/**
 * Campo de formulario del esqueleto: label + "input" solo de lectura. En la
 * Fase 3 se reemplaza por controles reales (TextInput, picker, etc.).
 */
export function Field({ label, value, placeholder, required, chevron }: FieldProps) {
  const hasValue = value != null && value !== '';
  return (
    <View className="mb-3">
      <Text className="mb-1 text-[11px] text-ink-500">
        {label}
        {required ? <Text className="text-clay-600"> *</Text> : null}
      </Text>
      <View className="flex-row items-center justify-between rounded-lg border border-ink-200 bg-white px-3 py-2.5">
        <Text className={`text-[13px] ${hasValue ? 'text-ink-800' : 'text-ink-400'}`}>
          {hasValue ? value : placeholder ?? ''}
        </Text>
        {chevron ? <Ionicons name="chevron-down" size={15} color="#7d8a84" /> : null}
      </View>
    </View>
  );
}
