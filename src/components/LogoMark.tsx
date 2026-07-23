import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/** Marca provisoria: pin de mapa sobre cuadrado de marca. Ver docs/marca.md. */
export function LogoMark({ size = 46 }: { size?: number }) {
  return (
    <View
      className="items-center justify-center rounded-xl bg-brand-600"
      style={{ width: size, height: size }}
    >
      <Ionicons name="location" size={size * 0.5} color="#ffffff" />
    </View>
  );
}
