import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { VoiceStatus } from '../../types';

const LABEL: Record<VoiceStatus, string> = {
  idle: 'Нажмите и говорите',
  listening: 'Слушаю…',
  processing: 'Обрабатываю…',
  error: 'Ошибка — попробуйте ещё раз',
};

interface Props {
  status: VoiceStatus;
  onPress: () => void;
}

export function VoiceButton({ status, onPress }: Props) {
  const isListening = status === 'listening';
  const isProcessing = status === 'processing';

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        disabled={isProcessing}
        style={[
          styles.button,
          isListening && styles.buttonActive,
          isProcessing && styles.buttonDisabled,
        ]}
      >
        {isProcessing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.icon}>{isListening ? '■' : '🎤'}</Text>
        )}
      </Pressable>
      <Text style={styles.label}>{LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  button: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: '#111',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.25,
    shadowRadius: 12, shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  buttonActive: { backgroundColor: '#e11d48' },
  buttonDisabled: { backgroundColor: '#9ca3af' },
  icon: { fontSize: 36, color: '#fff' },
  label: { fontSize: 15, color: '#6b7280' },
});