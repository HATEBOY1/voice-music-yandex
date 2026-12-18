import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PlayerStatus } from '../../types';

interface Props {
  status: PlayerStatus;
  onPrev: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  onStop: () => void;
}

export function PlayerControls({ status, onPrev, onPlayPause, onNext, onStop }: Props) {
  const isPlaying = status === 'playing';

  return (
    <View style={styles.row}>
      <Pressable onPress={onPrev} style={styles.side}>
        <Text style={styles.sideIcon}>⏮</Text>
      </Pressable>

      <Pressable onPress={onPlayPause} style={styles.main}>
        <Text style={styles.mainIcon}>{isPlaying ? '⏸' : '▶'}</Text>
      </Pressable>

      <Pressable onPress={onNext} style={styles.side}>
        <Text style={styles.sideIcon}>⏭</Text>
      </Pressable>

      <Pressable onPress={onStop} style={styles.stop}>
        <Text style={styles.stopIcon}>⏹</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  side: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' },
  sideIcon: { fontSize: 22, color: '#111' },
  main: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' },
  mainIcon: { fontSize: 28, color: '#fff' },
  stop: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fee2e2' },
  stopIcon: { fontSize: 20, color: '#b91c1c' },
});