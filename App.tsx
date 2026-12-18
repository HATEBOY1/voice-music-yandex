import React from 'react';
import { HomeScreen } from './frontend/screens/HomeScreen';
import type { VoiceMusicClient } from './types';

const mockClient: VoiceMusicClient = {
  async startListening() {},
  async stopListening() {
    return 'включи группу крови';
  },
  async executeCommand(text) {
    return {
      action: 'play',
      query: 'группа крови',
      success: true,
      track: { id: '1', title: 'Группа крови', artist: 'Кино' },
    };
  },
  async next() {},
  async previous() {},
  async pause() {},
  async resume() {},
  async stop() {},
};

export default function App() {
  return <HomeScreen client={mockClient} />;
}