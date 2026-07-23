import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Contenedor base: respeta el notch y pinta el fondo neutro de la app. */
export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-brand-600">
      <View className="flex-1 bg-ink-50">{children}</View>
    </SafeAreaView>
  );
}
