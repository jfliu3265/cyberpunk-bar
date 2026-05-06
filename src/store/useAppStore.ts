import { create } from 'zustand';
import type { Lang } from '../systems/i18n';
import { characters } from '../data/characters';
import { drinks } from '../data/drinks';

const STORAGE_KEY = 'cyberpunk-bar-state';

export interface Achievement {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-drink', nameZh: '初来乍到', nameEn: 'First Round', descZh: '购买第一杯饮品', descEn: 'Buy your first drink', icon: '🍺' },
  { id: 'drunkard', nameZh: '酒鬼', nameEn: 'Drunkard', descZh: '品尝所有普通饮品', descEn: 'Taste all regular drinks', icon: '🥴' },
  { id: 'social', nameZh: '社交达人', nameEn: 'Social Butterfly', descZh: '与所有角色对话', descEn: 'Talk to all characters', icon: '🗣️' },
  { id: 'connoisseur', nameZh: '鉴赏家', nameEn: 'Connoisseur', descZh: '解锁隐藏酒单', descEn: 'Unlock the secret menu', icon: '✨' },
  { id: 'explorer', nameZh: '夜之城探索者', nameEn: 'Night City Explorer', descZh: '访问所有页面', descEn: 'Visit every page', icon: '🗺️' },
  { id: 'high-roller', nameZh: '豪客', nameEn: 'High Roller', descZh: '单次消费超过 ₿80', descEn: 'Spend ₿80+ in one purchase', icon: '💰' },
  { id: 'regular', nameZh: '常客', nameEn: 'Regular', descZh: '累计购买10杯饮品', descEn: 'Buy 10 drinks total', icon: '🏆' },
  { id: 'polyglot', nameZh: '双语者', nameEn: 'Polyglot', descZh: '切换一次语言', descEn: 'Switch language once', icon: '🌐' },
];

export const ALL_PAGES = ['/', '/bar', '/drinks', '/characters', '/world'];
const NORMAL_DRINK_IDS = drinks.filter((d) => !d.hidden).map((d) => d.id);
const ALL_CHAR_IDS = characters.map((c) => c.id);

export type NotificationCategory = 'achievement' | 'atmosphere' | 'purchase' | 'system';

export interface Notification {
  id: string;
  textZh: string;
  textEn: string;
  category: NotificationCategory;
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
  pushNotification: (n: Omit<Notification, 'id' | 'time'> & { category?: NotificationCategory }) => void;
  dismissNotification: (id: string) => void;
  terminalOpen: boolean;
  setTerminalOpen: (v: boolean) => void;
  progressOpen: boolean;
  setProgressOpen: (v: boolean) => void;
  langSwitched: boolean;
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
      langSwitched: state.langSwitched,
    }));
  } catch {
    // ignore quota errors
  }
}

const saved = loadState();

function checkAchievements(get: () => AppState) {
  const s = get();
  const unlock = s.unlockAchievement;

  // first-drink
  if (Object.keys(s.purchasedDrinks).length >= 1) unlock('first-drink');

  // drunkard: tasted all normal drinks
  const tastedNormal = NORMAL_DRINK_IDS.every((id) => (s.purchasedDrinks[id] ?? 0) > 0);
  if (tastedNormal) unlock('drunkard');

  // social: talked to all characters
  const talkedAll = ALL_CHAR_IDS.every((id) => (s.charVisits[id] ?? 0) > 0);
  if (talkedAll) unlock('social');

  // connoisseur: unlocked hidden menu (5+ total purchases)
  const total = Object.values(s.purchasedDrinks).reduce((a, b) => a + b, 0);
  if (total >= 5) unlock('connoisseur');

  // explorer: visited all pages
  if (ALL_PAGES.every((p) => s.visitedPages.includes(p))) unlock('explorer');

  // high-roller: already checked in buyDrink

  // regular: 10+ total purchases
  if (total >= 10) unlock('regular');

  // polyglot
  if (s.langSwitched) unlock('polyglot');
}

export const useAppStore = create<AppState>((set, get) => ({
  lang: saved.lang ?? 'zh',
  setLang: (lang) => {
    set({ lang, langSwitched: true });
    saveState({ ...get(), lang, langSwitched: true });
    checkAchievements(get);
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
    checkAchievements(get);
  },
  credits: saved.credits ?? 200,
  purchasedDrinks: saved.purchasedDrinks ?? {},
  buyDrink: (id, price) => {
    if (get().credits < price) return false;
    const credits = get().credits - price;
    const purchasedDrinks = { ...get().purchasedDrinks, [id]: (get().purchasedDrinks[id] ?? 0) + 1 };
    set({ credits, purchasedDrinks });
    saveState({ ...get(), credits, purchasedDrinks });
    // high-roller check
    if (price >= 80) get().unlockAchievement('high-roller');
    checkAchievements(get);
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
      get().pushNotification({ textZh: `🏆 成就解锁: ${ach.nameZh}`, textEn: `🏆 Achievement: ${ach.nameEn}`, category: 'achievement' });
    }
  },
  visitedPages: saved.visitedPages ?? [],
  addVisitedPage: (path) => {
    if (get().visitedPages.includes(path)) return;
    const visitedPages = [...get().visitedPages, path];
    set({ visitedPages });
    saveState({ ...get(), visitedPages });
    checkAchievements(get);
  },
  notifications: [],
  pushNotification: (n) => {
    const notification: Notification = { ...n, category: n.category ?? 'system', id: `${Date.now()}-${Math.random()}`, time: Date.now() };
    set({ notifications: [...get().notifications, notification] });
    setTimeout(() => get().dismissNotification(notification.id), 5000);
  },
  dismissNotification: (id) => {
    set({ notifications: get().notifications.filter((n) => n.id !== id) });
  },
  terminalOpen: false,
  setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
  progressOpen: false,
  setProgressOpen: (progressOpen) => set({ progressOpen }),
  langSwitched: (saved as Record<string, unknown>).langSwitched === true,
}));
