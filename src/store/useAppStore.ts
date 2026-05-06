import { create } from 'zustand';
import type { Lang } from '../systems/i18n';

const STORAGE_KEY = 'cyberpunk-bar-state';

interface AppState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  bgmPlaying: boolean;
  setBgmPlaying: (v: boolean) => void;
  currentBgm: string | null;
  setCurrentBgm: (v: string | null) => void;
  charVisits: Record<string, number>;
  addCharVisit: (id: string) => void;
  credits: number;
  purchasedDrinks: Record<string, number>;
  buyDrink: (id: string, price: number) => boolean;
  totalPurchases: () => number;
}

function loadState(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveState(state: Partial<AppState>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      charVisits: state.charVisits,
      credits: state.credits,
      purchasedDrinks: state.purchasedDrinks,
    }));
  } catch {
    // ignore quota errors
  }
}

const saved = loadState();

export const useAppStore = create<AppState>((set, get) => ({
  lang: saved.lang ?? 'zh',
  setLang: (lang) => {
    set({ lang });
    saveState({ ...get(), lang });
  },
  bgmPlaying: false,
  setBgmPlaying: (bgmPlaying) => set({ bgmPlaying }),
  currentBgm: null,
  setCurrentBgm: (currentBgm) => set({ currentBgm }),
  charVisits: saved.charVisits ?? {},
  addCharVisit: (id) => {
    const visits = { ...get().charVisits, [id]: (get().charVisits[id] ?? 0) + 1 };
    set({ charVisits: visits });
    saveState({ ...get(), charVisits: visits });
  },
  credits: saved.credits ?? 200,
  purchasedDrinks: saved.purchasedDrinks ?? {},
  buyDrink: (id, price) => {
    if (get().credits < price) return false;
    const credits = get().credits - price;
    const purchasedDrinks = { ...get().purchasedDrinks, [id]: (get().purchasedDrinks[id] ?? 0) + 1 };
    set({ credits, purchasedDrinks });
    saveState({ ...get(), credits, purchasedDrinks });
    return true;
  },
  totalPurchases: () => Object.values(get().purchasedDrinks).reduce((a, b) => a + b, 0),
}));
