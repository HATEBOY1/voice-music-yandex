export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'error';

export type CommandAction =
  | 'play' | 'next' | 'prev' | 'pause' | 'resume' | 'stop' | 'unknown';

export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl?: string;
}

export interface VoiceCommand {
  id: string;
  rawText: string;
  action: CommandAction;
  query?: string;
  timestamp: number;
  success: boolean;
}

export interface CommandResult {
  action: CommandAction;
  query?: string;
  track?: Track;
  success: boolean;
}

/**
 * Единственный интерфейс, который UI требует от «движка».
 * Реализуйте его поверх expo-speech-recognition + Ynison (Yandex Music realtime),
 * либо поверх вашего backend-эндпоинта.
 */
export interface VoiceMusicClient {
  startListening(): Promise<void>;
  stopListening(): Promise<string>; // распознанный текст
  executeCommand(text: string): Promise<CommandResult>;
  next(): Promise<void>;
  previous(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  stop(): Promise<void>;
}