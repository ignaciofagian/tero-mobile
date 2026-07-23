import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TopBarProps {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onBack?: () => void;
  right?: React.ReactNode;
}

/** Barra superior verde de marca. */
export function TopBar({ title, icon, onBack, right }: TopBarProps) {
  return (
    <View className="flex-row items-center gap-2 bg-brand-600 px-4 pb-3 pt-2">
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} accessibilityLabel="Volver">
          <Ionicons name="chevron-back" size={22} color="#eafaf2" />
        </Pressable>
      ) : icon ? (
        <Ionicons name={icon} size={20} color="#eafaf2" />
      ) : null}
      <Text className="text-[16px] font-medium text-brand-50">{title}</Text>
      {right ? <View className="ml-auto">{right}</View> : null}
    </View>
  );
}
