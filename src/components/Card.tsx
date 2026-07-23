import React from 'react';
import { Pressable, View } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
}

/** Tarjeta blanca con borde sutil — la unidad visual base de las listas. */
export function Card({ children, onPress, className = '' }: CardProps) {
  const base = `rounded-xl border border-ink-200 bg-white p-3 ${className}`;
  if (onPress) {
    return (
      <Pressable onPress={onPress} className={`${base} active:bg-ink-50`}>
        {children}
      </Pressable>
    );
  }
  return <View className={base}>{children}</View>;
}
