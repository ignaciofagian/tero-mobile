import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/LogoMark';
import { PrimaryButton } from '../../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('perito@estudio.com');
  const [password, setPassword] = useState('demo1234');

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
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          className="mb-3 rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-800"
        />

        <Text className="mb-1 text-[11px] text-ink-500">Contraseña</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="mb-5 rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-[13px] text-ink-800"
        />

        <PrimaryButton label="Ingresar" onPress={() => navigation.replace('Packages')} />

        <View className="mt-4 flex-row items-center justify-center gap-1.5">
          <Ionicons name="sync-outline" size={14} color="#7d8a84" />
          <Text className="text-[11px] text-ink-500">Funciona con o sin conexión; sincroniza sola</Text>
        </View>
      </View>
    </Screen>
  );
}
