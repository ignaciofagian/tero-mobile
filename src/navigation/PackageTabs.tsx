import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from './types';
import { TasksScreen } from '../features/tasks/TasksScreen';
import { RelevarScreen } from '../features/relevar/RelevarScreen';
import { FieldMapScreen } from '../features/map/FieldMapScreen';
import { SyncScreen } from '../features/sync/SyncScreen';
import { useQueue } from '../state/queue';

const Tab = createBottomTabNavigator<TabParamList>();

type Props = NativeStackScreenProps<RootStackParamList, 'PackageTabs'>;

const ICONS: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Tareas: 'checkbox-outline',
  Relevar: 'add-circle-outline',
  Mapa: 'map-outline',
  Sync: 'sync-outline',
};

export function PackageTabs({ route }: Props) {
  const { packageId } = route.params;
  const { pendingCount } = useQueue();

  return (
    <Tab.Navigator
      screenOptions={({ route: r }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1f6c4e',
        tabBarInactiveTintColor: '#7d8a84',
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[r.name as keyof TabParamList]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Tareas" component={TasksScreen} initialParams={{ packageId }} />
      <Tab.Screen name="Relevar" component={RelevarScreen} initialParams={{ packageId }} />
      <Tab.Screen name="Mapa" component={FieldMapScreen} initialParams={{ packageId }} />
      <Tab.Screen
        name="Sync"
        component={SyncScreen}
        options={{ tabBarBadge: pendingCount > 0 ? pendingCount : undefined }}
      />
    </Tab.Navigator>
  );
}
