import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from './Screen';
import { TopBar } from './TopBar';

/**
 * Marcador para las pantallas que todavía no se conectan al backend: dependen
 * del manifiesto del paquete (releases/latest) — formularios, capas y features —
 * que se cablea en el próximo pase. Evita romper el flujo cuando la app corre
 * contra la API real (los ids son GUID reales que aún no tienen datos locales).
 */
export function ManifestPending({ title, onBack }: { title?: string; onBack?: () => void }) {
  return (
    <Screen>
      <TopBar title={title ?? 'Próximamente'} icon="cube-outline" onBack={onBack} />
      <View className="flex-1 items-center justify-center px-8">
        <Ionicons name="construct-outline" size={34} color="#a9b5af" />
        <Text className="mt-3 text-center text-[13px] text-ink-500">
          Esta pantalla se conecta al backend en el próximo pase: requiere el manifiesto del
          paquete (formularios, capas y features de las capas).
        </Text>
      </View>
    </Screen>
  );
}
