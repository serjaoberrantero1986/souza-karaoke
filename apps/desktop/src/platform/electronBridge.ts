import type { BackgroundMusicSource } from '../types/settings';

export type RemoteInfo = { links: { host: string; name: string; participant: string; operator: string; participantQr: string; operatorQr: string }[] };
export type SavedPhoto = { id: string; fileName: string; singer: string; song: string; score: number; createdAt: string; dataUrl?: string };
export type RemoteRequest = { id: number; action: string; query: string; trackId: string; queueId: string; name: string; role: string; deviceId: string; reaction: string; photoDataUrl: string; pin: string; connectedCount: number; score: number };
export type AudioPipelineMessage = { id: string; type: 'command' | 'ready' | 'media' | 'error' | 'audio-ready' | 'diagnostic'; status?: string; pitch?: number; volume?: number; time?: number; duration?: number; seekRevision?: number; error?: string; errorCode?: number; frequency?: number; rms?: number };

declare global { interface Window { desktop?: {
  audioOpen: (options: { id: string; videoId: string; bounds: { x: number; y: number; width: number; height: number } }) => Promise<{ status: 'ready' | 'cancelled' | 'failed'; message?: string }>;
  audioBounds: (options: { id: string; bounds: { x: number; y: number; width: number; height: number } }) => Promise<void>;
  audioClose: (id: string) => Promise<void>;
  audioSend: (message: AudioPipelineMessage) => void;
  audioListen: (callback: (message: AudioPipelineMessage) => void) => () => void;
  quit: () => Promise<void>;
  setAutoStart: (enabled: boolean) => Promise<void>;
  setSecondDisplay: (enabled: boolean) => Promise<{ active: boolean; external: boolean }>;
  selectBackgroundMusic: (source: 'file' | 'folder') => Promise<boolean>;
  loadBackgroundMusic: (source: BackgroundMusicSource) => Promise<string[]>;
  selectLocalLibrary: () => Promise<{ folder: string; tracks: import('../types/track').Track[] } | null>;
  loadLocalLibrary: () => Promise<{ folder: string; tracks: import('../types/track').Track[] }>;
  studioSelectAudio: () => Promise<string>;
  driveStatus: () => Promise<{ connected: boolean; pending: boolean; backup?: import('../stores/driveBackupStore').BackupState }>;
  driveConnect: () => Promise<{ connected: boolean; cancelled: boolean }>;
  driveList: () => Promise<{ id: string; name: string; createdTime: string }[]>;
  driveBackup: () => Promise<{ id?: string; files?: number; totalBytes?: number; pendingCleanup?: boolean; cancelled?: boolean }>;
  driveCancelBackup: () => Promise<{ accepted: boolean }>;
  driveRestore: (id: string) => Promise<{ folder: string; files: number; totalBytes: number; unavailableSources?: number } | null>;
  driveUseRestored: () => Promise<{ folder: string; available: boolean }>;
  driveDiscardPending: () => Promise<{ discarded: boolean }>;
  driveListen: (callback: (update: { current: number; total: number; status?: 'running' | 'completed' | 'failed' | 'cancelled'; id?: string; message?: string }) => void) => () => void;
  studioLibraryStatus: () => Promise<{ folder: string; available: boolean }>;
  studioLibraryPrepared: () => Promise<{ youtubeId: string; source: string; title: string; artist: string; duration: number }[]>;
  studioSelectLibrary: () => Promise<{ folder: string; available: boolean } | null>;
  studioActivatePrepared: (key: string) => Promise<import('../pages/studio/studioProject').PreparedPlayback>;
  studioSearch: (query: string) => Promise<{ id: string; title: string; artist: string }[]>;
  studioStart: (options: { source: string; youtubeId?: string; mode: 'karaoke' | 'instruments'; background?: boolean; jobId?: string; title?: string; artist?: string; trackSeconds?: number }) => Promise<import('../pages/studio/studioProject').ProcessedStudioProject | { status: 'cancelled' }>;
  studioCancel: (jobId?: string) => Promise<boolean>;
  studioListen: (callback: (update: { status: 'processing'; message: string; jobId?: string; background?: boolean }) => void) => () => void;
  loadYoutubeKey: () => Promise<string>;
  youtubeMetadata: (id: string) => Promise<{ title: string; author_name: string }>;
  saveYoutubeKey: (key: string) => Promise<void>;
  recoveryStatus: () => Promise<{ email: string }>;
  recoverySendEmailCode: (email: string) => Promise<void>;
  recoveryConfirmEmail: (code: string) => Promise<{ email: string }>;
  recoverySendResetCode: () => Promise<void>;
  recoveryResetPin: (code: string, pin: string) => Promise<{ pin: string }>;
  savePhoto: (photo: Omit<SavedPhoto, 'id' | 'fileName' | 'createdAt'> & { dataUrl: string }) => Promise<SavedPhoto>;
  listPhotos: () => Promise<SavedPhoto[]>;
  readPhoto: (id: string) => Promise<string>;
  deletePhoto: (id: string) => Promise<void>;
  selectPhotoFolder: () => Promise<string>;
  getPhotoFolder: () => Promise<string>;
  remoteRefresh: (known: { host: string; name: string }[]) => Promise<RemoteInfo | null>;
  remoteStart: () => Promise<RemoteInfo>;
  remoteConfigure: (permanent: boolean) => Promise<RemoteInfo>;
  remoteStop: () => Promise<void>;
  remoteListen: (callback: (request: RemoteRequest) => void) => () => void;
  remoteReply: (reply: { id: number; result?: unknown; error?: string }) => void;
} } }

export type DesktopBridge = NonNullable<Window['desktop']>;

// A leitura é feita no momento do uso: o preload pode surgir após o módulo ser carregado.
export const platform = {
  get desktop(): DesktopBridge | undefined {
    return typeof window === 'undefined' ? undefined : window.desktop;
  },
};
