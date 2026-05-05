import { create } from 'zustand';
import type { Lang } from '../systems/i18n';

interface AppState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  bgmPlaying: boolean;
  setBgmPlaying: (v: boolean) => void;
  currentBgm: string | null;
  setCurrentBgm: (v: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  lang: 'zh',
  setLang: (lang) => set({ lang }),
  bgmPlaying: false,
  setBgmPlaying: (bgmPlaying) => set({ bgmPlaying }),
  currentBgm: null,
  setCurrentBgm: (currentBgm) => set({ currentBgm }),
}));
