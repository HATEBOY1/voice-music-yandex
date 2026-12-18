import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { PlayerStatus, Track } from '../../types';

const BADGE: Record<PlayerStatus, string> = {
  idle: 'Остановлено',
  loading: 'Загрузка',
  playing: 'Воспроизводится',
  paused: 'Пауза',
  error: 'Ошибка',
};

interface Props {
  track: Track | null;
  status: PlayerStatus;
}

export function NowPlayingCard({ track, status }: Props) {
  if (!track) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          {status === 'loading' ? 'Загружаю трек…' : 'Ничего не воспроизводится'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {track.coverUrl ? (
        <Image source={{ uri: track.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text style={styles.coverIcon}>♪</Text>
        </View>
      )}
      <Text style={styles.title} numberOfLines={2}>{track.title}</Text>
      <Text style={styles.artist} numberOfLines={1}>{track.artist}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{BADGE[status]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    width: '100%', aspectRatio: 1, borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emptyText: { color: '#6b7280', fontSize: 15 },
  card: { alignItems: 'center', marginBottom: 16 },
  cover: { width: 260, height: 260, borderRadius: 20, marginBottom: 16, backgroundColor: '#e5e7eb' },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  coverIcon: { fontSize: 72, color: '#9ca3af' },
  title: { fontSize: 20, fontWeight: '700', color: '#111', textAlign: 'center' },
  artist: { fontSize: 16, color: '#6b7280', marginTop: 4 },
  badge: {
    marginTop: 8, paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 999, backgroundColor: '#eef2ff',
  },
  badgeText: { fontSize: 12, color: '#4338ca', fontWeight: '600' },
});