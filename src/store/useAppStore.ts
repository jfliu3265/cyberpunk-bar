import { create } from 'zustand';
import type { Lang } from '../systems/i18n';

const STORAGE_KEY = 'cyberpunk-bar-state';

export interface Achievement {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-drink', nameZh: '初来乍到', nameEn: 'First Round', descZh: '购买第一杯饮品', descEn: 'Buy your first drink' },
  { id: 'drunkard', nameZh: '酒鬼', nameEn: 'Drunkard', descZh: '品尝所有普通饮品', descEn: 'Taste all regular drinks' },
  { id: 'social', nameZh: '社交达人', nameEn: 'Social Butterfly', descZh: '与所有角色对话', descEn: 'Talk to all characters' },
  { id: 'connoisseur', nameZh: '鉴赏家', nameEn: 'Connoisseur', descZh: '解锁隐藏酒单', descEn: 'Unlock the secret menu' },
  { id: 'explorer', nameZh: '夜之城探索者', nameEn: 'Night City Explorer', descZh: '访问所有页面', descEn: 'Visit every page' },
];

export interface Notification {
  id: string;
  textZh: string;
  textEn: string;
  time: number;
}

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
  unlockedAchievements: string[];
  unlockAchievement: (id: string) => void;
  visitedPages: string[];
  addVisitedPage: (path: string) => void;
  notifications: Notification[];
  pushNotification: (n: Omit<Notification, 'id' | 'time'>) => void;
  dismissNotification: (id: string) => void;
  terminalOpen: boolean;
  setTerminalOpen: (v: boolean) => void;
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
      unlockedAchievements: state.unlockedAchievements,
      visitedPages: state.visitedPages,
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
  unlockedAchievements: saved.unlockedAchievements ?? [],
  unlockAchievement: (id) => {
    if (get().unlockedAchievements.includes(id)) return;
    const unlockedAchievements = [...get().unlockedAchievements, id];
    set({ unlockedAchievements });
    saveState({ ...get(), unlockedAchievements });
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (ach) {
      get().pushNotification({ textZh: `🏆 成就解锁: ${ach.nameZh}`, textEn: `🏆 Achievement: ${ach.nameEn}` });
    }
  },
  visitedPages: saved.visitedPages ?? [],
  addVisitedPage: (path) => {
    if (get().visitedPages.includes(path)) return;
    const visitedPages = [...get().visitedPages, path];
    set({ visitedPages });
    saveState({ ...get(), visitedPages });
  },
  notifications: [],
  pushNotification: (n) => {
    const notification: Notification = { ...n, id: `${Date.now()}-${Math.random()}`, time: Date.now() };
    set({ notifications: [...get().notifications, notification] });
    setTimeout(() => get().dismissNotification(notification.id), 5000);
  },
  dismissNotification: (id) => {
    set({ notifications: get().notifications.filter((n) => n.id !== id) });
  },
  terminalOpen: false,
  setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
}));
