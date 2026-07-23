import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { LoginScreen } from '../features/auth/LoginScreen';
import { PackagesScreen } from '../features/packages/PackagesScreen';
import { PackageDownloadScreen } from '../features/packages/PackageDownloadScreen';
import { MapPickScreen } from '../features/map/MapPickScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { SurveyScreen } from '../features/survey/SurveyScreen';
import { PackageTabs } from './PackageTabs';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Packages" component={PackagesScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="PackageDownload" component={PackageDownloadScreen} />
      <Stack.Screen name="PackageTabs" component={PackageTabs} />
      <Stack.Screen name="MapPick" component={MapPickScreen} />
      <Stack.Screen name="Survey" component={SurveyScreen} />
    </Stack.Navigator>
  );
}
