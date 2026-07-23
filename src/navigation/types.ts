import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Tareas: { packageId: string };
  Relevar: { packageId: string };
  Mapa: { packageId: string };
  Sync: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Packages: undefined;
  Settings: undefined;
  PackageDownload: { packageId: string };
  PackageTabs: NavigatorScreenParams<TabParamList> & { packageId: string };
  MapPick: { packageId: string; formId: string };
  Survey: { packageId: string; formId: string; taskId?: string; featureId?: string };
};
