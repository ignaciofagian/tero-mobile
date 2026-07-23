import Constants from 'expo-constants';

/**
 * URL base del backend. Se toma de EXPO_PUBLIC_API_URL o de `extra.apiBaseUrl`
 * en app.json. Ejemplos:
 *   - emulador Android:  http://10.0.2.2:5199
 *   - web / iOS sim:     http://localhost:5199
 *   - teléfono físico:   http://<IP-de-tu-PC>:5199  (misma red)
 *
 * Si queda vacía, la app corre con datos MOCK (demo/offline) — no pega a la red.
 */
const fromEnv = process.env.EXPO_PUBLIC_API_URL;
const fromExtra = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;

export const API_BASE_URL: string = (fromEnv || fromExtra || '').replace(/\/+$/, '');

/** Sin baseUrl configurada → modo mock (el esqueleto sigue navegable sin backend). */
export const USE_MOCK = API_BASE_URL === '';
