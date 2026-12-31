import { create } from 'zustand';
import type { RemoteInfo } from '../platform/electronBridge';
export type { RemoteInfo, SavedPhoto, RemoteRequest, AudioPipelineMessage } from '../platform/electronBridge';
export const useRemoteStore = create<{ info: RemoteInfo | null; selected: number; connectedDevices: number; setInfo: (info: RemoteInfo | null) => void; select: (index: number) => void }>(set => ({ info: null, selected: 0, connectedDevices: 0, setInfo: info => set(state => {
  const host = state.info?.links[state.selected]?.host;
  const selected = info?.links.findIndex(link => link.host === host) ?? -1;
  return { info, selected: Math.max(0, selected), ...(info ? {} : { connectedDevices: 0 }) };
}), select: selected => set({ selected }) }));
