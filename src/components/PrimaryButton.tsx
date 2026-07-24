import React from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'solid' | 'ghost';
  disabled?: boolean;
  testID?: string;
}

export function PrimaryButton({ label, onPress, icon, variant = 'solid', disabled = false, testID }: PrimaryButtonProps) {
  const solid = variant === 'solid';
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      className={`flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 ${
        solid ? 'bg-brand-600 active:bg-brand-700' : 'border border-ink-200 bg-white active:bg-ink-50'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      {icon ? <Ionicons name={icon} size={17} color={solid ? '#ffffff' : '#1f6c4e'} /> : null}
      <Text className={`text-[14px] font-medium ${solid ? 'text-white' : 'text-brand-700'}`}>{label}</Text>
    </Pressable>
  );
}
