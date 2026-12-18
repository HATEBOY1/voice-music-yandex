import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VoiceButton } from '../components/VoiceButton';
import { NowPlayingCard } from '../components/NowPlayingCard';
import { PlayerControls } from '../components/PlayerControls';
import { CommandFeed } from '../components/CommandFeed';
import { usePlayerStore } from '../../store/playerStore';
import type { VoiceMusicClient, VoiceStatus } from '../../types';

interface Props {
  client: VoiceMusicClient;
}

export function HomeScreen({ client }: Props) {
  const { track, status, commands, setTrack, setStatus, addCommand } = usePlayerStore();
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleVoicePress = useCallback(async () => {
    setError(null);

    // Уже слушаем → останавливаем запись и выполняем команду
    if (voiceStatus === 'listening') {
      setVoiceStatus('processing');
      try {
        const text = await client.stopListening();
        const result = await client.executeCommand(text);

        addCommand({
          id: String(Date.now()),
          rawText: text,
          action: result.action,
          query: result.query,
          timestamp: Date.now(),
          success: result.success,
        });

        if (result.track) {
          setTrack(result.track);
          setStatus('playing');
        } else if (result.action === 'pause') {
          setStatus('paused');
        } else if (result.action === 'resume') {
          setStatus('playing');
        } else if (result.action === 'stop') {
          setStatus('idle');
          setTrack(null);
        }
      } catch (e: any) {
        setError(e.message ?? 'Не удалось обработать команду');
      } finally {
        setVoiceStatus('idle');
      }
      return;
    }

    // Начинаем новую запись
    setVoiceStatus('listening');
    try {
      await client.startListening();
    } catch (e: any) {
      setError(e.message ?? 'Не удалось начать запись');
      setVoiceStatus('error');
    }
  }, [voiceStatus, client, addCommand, setTrack, setStatus]);

  const handlePlayPause = useCallback(async () => {
    try {
      if (status === 'playing') {
        await client.pause();
        setStatus('paused');
      } else {
        await client.resume();
        setStatus('playing');
      }
    } catch (e: any) {
      setError(e.message ?? 'Ошибка управления воспроизведением');
    }
  }, [status, client, setStatus]);

  const handleNext = useCallback(async () => {
    try { await client.next(); } catch (e: any) { setError(e.message ?? 'Ошибка'); }
  }, [client]);

  const handlePrev = useCallback(async () => {
    try { await client.previous(); } catch (e: any) { setError(e.message ?? 'Ошибка'); }
  }, [client]);

  const handleStop = useCallback(async () => {
    try {
      await client.stop();
      setStatus('idle');
      setTrack(null);
    } catch (e: any) {
      setError(e.message ?? 'Ошибка остановки');
    }
  }, [client, setStatus, setTrack]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Голосовая Яндекс Музыка</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <NowPlayingCard track={track} status={status} />

        <PlayerControls
          status={status}
          onPrev={handlePrev}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onStop={handleStop}
        />

        <View style={styles.spacer} />

        <VoiceButton status={voiceStatus} onPress={handleVoicePress} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>История команд</Text>
          <CommandFeed commands={commands} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 24, paddingBottom: 48, alignItems: 'stretch' },
  heading: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  error: { color: '#b91c1c', textAlign: 'center', marginBottom: 12 },
  spacer: { height: 28 },
  section: { marginTop: 32 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 8 },
});