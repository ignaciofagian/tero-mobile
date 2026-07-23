import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/LogoMark';
import { PrimaryButton } from '../../components/PrimaryButton';
import { API_BASE_URL, USE_MOCK } from '../../config';
import { ApiError } from '../../shared/api/client';
import { useAuth } from './session';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { status, login } = useAuth();
  const [email, setEmail] = useState(USE_MOCK ? 'perito@estudio.com' : 'user@demo.com');
  const [password, setPassword] = useState(USE_MOCK ? 'demo1234' : 'user1234');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sesión ya iniciada (restaurada del almacenamiento) → saltar el login.
  useEffect(() => {
    if (status === 'signedIn') navigation.replace('Packages');
  }, [status, navigation]);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigation.replace('Packages');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo conectar con el servidor.');
    } finally {
      setBusy(false);
    }
  }

  if (status === 'loading') {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#1f6c4e" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View className="flex-1 justify-center px-7">
        <View className="mb-8 items-center">
          <LogoMark size={54} />
          <Text className="mt-3 text-[22px] font-medium text-ink-800">Tero Campo</Text>
          <Text className="mt-1 text-[13px] text-ink-500">Relevamiento en el terreno</Text>
        </View>

        <Text className="mb-1 text-[11px] text-ink-500">Correo</Text>
        <TextInput
          testID="login-email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!busy}
          className="mb-3 rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-800"
        />

        <Text className="mb-1 text-[11px] text-ink-500">Contraseña</Text>
        <TextInput
          testID="login-password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!busy}
          className="mb-5 rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-800"
        />

        {error ? (
          <View className="mb-3 flex-row items-center gap-2 rounded-lg bg-clay-50 px-3 py-2.5">
            <Ionicons name="alert-circle-outline" size={15} color="#a3312a" />
            <Text className="flex-1 text-[12px] text-clay-600">{error}</Text>
          </View>
        ) : null}

        <PrimaryButton
          testID="login-submit"
          label={busy ? 'Ingresando…' : 'Ingresar'}
          icon={busy ? undefined : 'log-in-outline'}
          onPress={submit}
        />

        <View className="mt-4 flex-row items-center justify-center gap-1.5">
          <Ionicons name={USE_MOCK ? 'flask-outline' : 'server-outline'} size={14} color="#7d8a84" />
          <Text className="text-[11px] text-ink-500">
            {USE_MOCK ? 'Modo demo (datos de ejemplo)' : `Conectado a ${API_BASE_URL}`}
          </Text>
        </View>
      </View>
    </Screen>
  );
}
