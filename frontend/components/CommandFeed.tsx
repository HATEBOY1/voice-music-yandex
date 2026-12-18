import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { CommandAction, VoiceCommand } from '../../types';

const ACTION_LABEL: Record<CommandAction, string> = {
  play: '▶ Включить',
  next: '⏭ Следующий',
  prev: '⏮ Предыдущий',
  pause: '⏸ Пауза',
  resume: '▶ Продолжить',
  stop: '⏹ Стоп',
  unknown: '? Не распознано',
};

interface Props {
  commands: VoiceCommand[];
}

export function CommandFeed({ commands }: Props) {
  if (commands.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Здесь появится история команд</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={commands}
      keyExtractor={(c) => c.id}
      scrollEnabled={false}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={[styles.dot, item.success ? styles.dotOk : styles.dotErr]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.raw}>«{item.rawText}»</Text>
            <Text style={styles.meta}>
              {ACTION_LABEL[item.action]}
              {item.query ? ` · ${item.query}` : ''}
            </Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: { padding: 16, alignItems: 'center' },
  emptyText: { color: '#9ca3af', fontSize: 13 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: '#f9fafb', marginBottom: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotOk: { backgroundColor: '#22c55e' },
  dotErr: { backgroundColor: '#ef4444' },
  raw: { fontSize: 14, color: '#111' },
  meta: { fontSize: 12, color: '#6b7280' },
});