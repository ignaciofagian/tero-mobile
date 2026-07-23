import * as SecureStore from 'expo-secure-store';

/** Almacenamiento seguro de tokens en nativo (Keychain / Keystore). */
export const storage = {
  get: (key: string) => SecureStore.getItemAsync(key),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  del: (key: string) => SecureStore.deleteItemAsync(key),
};
