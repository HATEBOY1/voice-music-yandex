import { create } from 'zustand';
import type { PlayerStatus, Track, VoiceCommand } from '../types';

interface PlayerState {
  track: Track | null;
  status: PlayerStatus;
  commands: VoiceCommand[];
  setTrack: (t: Track | null) => void;
  setStatus: (s: PlayerStatus) => void;
  addCommand: (c: VoiceCommand) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  track: null,
  status: 'idle',
  commands: [],
  setTrack: (track) => set({ track }),
  setStatus: (status) => set({ status }),
  addCommand: (c) =>
    set((s) => ({ commands: [c, ...s.commands].slice(0, 30) })),
}));