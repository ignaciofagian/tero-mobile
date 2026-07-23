import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type PillTone = 'green' | 'amber' | 'red' | 'gray';

const TONES: Record<PillTone, { bg: string; text: string; icon: string }> = {
  green: { bg: 'bg-brand-50', text: 'text-brand-700', icon: '#1a5741' },
  amber: { bg: 'bg-bronze-50', text: 'text-bronze-600', icon: '#8a5a10' },
  red: { bg: 'bg-clay-50', text: 'text-clay-600', icon: '#a3312a' },
  gray: { bg: 'bg-ink-100', text: 'text-ink-600', icon: '#434c47' },
};

interface PillProps {
  label: string;
  tone?: PillTone;
  icon?: keyof typeof Ionicons.glyphMap;
}

/** Etiqueta de estado. El rojo (`red`) es siempre alerta/estado, nunca decorativo. */
export function Pill({ label, tone = 'gray', icon }: PillProps) {
  const t = TONES[tone];
  return (
    <View className={`flex-row items-center gap-1 self-start rounded-full px-2.5 py-1 ${t.bg}`}>
      {icon ? <Ionicons name={icon} size={11} color={t.icon} /> : null}
      <Text className={`text-[11px] font-medium ${t.text}`}>{label}</Text>
    </View>
  );
}
