import { create } from 'zustand';
import type { Lang } from '../systems/i18n';
import { characters } from '../data/characters';
import { drinks } from '../data/drinks';

const STORAGE_KEY = 'cyberpunk-bar-state';

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Achievement {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  hintZh: string;
  hintEn: string;
  icon: string;
  rarity: AchievementRarity;
  secret?: boolean;
}

export const RARITY_COLORS: Record<AchievementRarity, string> = {
  common: '#00f0ff',
  rare: '#bf00ff',
  epic: '#ccff00',
  legendary: '#ff6600',
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-drink', nameZh: '初来乍到', nameEn: 'First Round', descZh: '购买第一杯饮品', descEn: 'Buy your first drink', hintZh: '去酒单页面购买任意饮品', hintEn: 'Buy any drink from the menu', icon: '🍺', rarity: 'common' },
  { id: 'drunkard', nameZh: '酒鬼', nameEn: 'Drunkard', descZh: '品尝所有普通饮品', descEn: 'Taste all regular drinks', hintZh: '尝试购买每一种普通饮品', hintEn: 'Try every regular drink', icon: '🥴', rarity: 'rare' },
  { id: 'social', nameZh: '社交达人', nameEn: 'Social Butterfly', descZh: '与所有角色对话', descEn: 'Talk to all characters', hintZh: '在酒吧和每个角色交谈', hintEn: 'Chat with every character', icon: '🗣️', rarity: 'rare' },
  { id: 'connoisseur', nameZh: '鉴赏家', nameEn: 'Connoisseur', descZh: '解锁隐藏酒单', descEn: 'Unlock the secret menu', hintZh: '累计购买5杯饮品', hintEn: 'Buy 5 drinks total', icon: '✨', rarity: 'epic' },
  { id: 'explorer', nameZh: '夜之城探索者', nameEn: 'Night City Explorer', descZh: '访问所有页面', descEn: 'Visit every page', hintZh: '浏览所有5个页面', hintEn: 'Browse all 5 pages', icon: '🗺️', rarity: 'common' },
  { id: 'high-roller', nameZh: '豪客', nameEn: 'High Roller', descZh: '单次消费超过 ₿80', descEn: 'Spend ₿80+ in one purchase', hintZh: '购买价格较高的饮品', hintEn: 'Buy a more expensive drink', icon: '💰', rarity: 'rare' },
  { id: 'regular', nameZh: '常客', nameEn: 'Regular', descZh: '累计购买10杯饮品', descEn: 'Buy 10 drinks total', hintZh: '累计购买10杯饮品', hintEn: 'Buy 10 drinks total', icon: '🏆', rarity: 'epic' },
  { id: 'polyglot', nameZh: '双语者', nameEn: 'Polyglot', descZh: '切换一次语言', descEn: 'Switch language once', hintZh: '在导航栏切换中/英文', hintEn: 'Toggle language in the navbar', icon: '🌐', rarity: 'common' },
  { id: 'knocker', nameZh: '叩门者', nameEn: 'The Knocker', descZh: '在入口处敲3次门', descEn: 'Knock on the door 3 times', hintZh: '反复点击入口的门', hintEn: 'Click the door repeatedly', icon: '🚪', rarity: 'rare', secret: true },
  { id: 'password-cracker', nameZh: '破译者', nameEn: 'Code Breaker', descZh: '输入正确密码进入酒吧', descEn: 'Enter the correct password', hintZh: '敲3次门后输入密码', hintEn: 'Knock 3 times, then enter code', icon: '🔓', rarity: 'epic', secret: true },
  { id: 'seat-warmer', nameZh: '常坐客', nameEn: 'Seat Warmer', descZh: '在吧台坐下', descEn: 'Sit at the bar counter', hintZh: '在酒吧场景找个凳子坐下', hintEn: 'Find a stool in the bar scene', icon: '🪑', rarity: 'common', secret: true },
  { id: 'neon-artist', nameZh: '霓虹艺术家', nameEn: 'Neon Artist', descZh: '切换霓虹灯颜色', descEn: 'Switch the neon light color', hintZh: '在酒吧场景找到霓虹灯并交互', hintEn: 'Find and interact with neon signs', icon: '💡', rarity: 'common', secret: true },
  { id: 'hidden-taste', nameZh: '禁忌之味', nameEn: 'Forbidden Taste', descZh: '购买一杯隐藏饮品', descEn: 'Buy a hidden drink', hintZh: '解锁隐藏酒单后购买', hintEn: 'Unlock and buy from the secret menu', icon: '🔬', rarity: 'epic', secret: true },
  { id: 'master', nameZh: '夜之城之主', nameEn: 'Master of Night City', descZh: '解锁所有其他成就', descEn: 'Unlock all other achievements', hintZh: '完成所有其他成就', hintEn: 'Complete all other achievements', icon: '👑', rarity: 'legendary' },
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
  achievementTimes: Record<string, number>;
  hasKnocked: boolean;
  setHasKnocked: () => void;
  hasEnteredPassword: boolean;
  setHasEnteredPassword: () => void;
  hasSatDown: boolean;
  setHasSatDown: () => void;
  hasSwitchedNeon: boolean;
  setHasSwitchedNeon: () => void;
  hasBoughtHidden: boolean;
  setHasBoughtHidden: () => void;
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
      achievementTimes: state.achievementTimes,
      hasKnocked: state.hasKnocked,
      hasEnteredPassword: state.hasEnteredPassword,
      hasSatDown: state.hasSatDown,
      hasSwitchedNeon: state.hasSwitchedNeon,
      hasBoughtHidden: state.hasBoughtHidden,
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

  // knocker
  if (s.hasKnocked) unlock('knocker');

  // password-cracker
  if (s.hasEnteredPassword) unlock('password-cracker');

  // seat-warmer
  if (s.hasSatDown) unlock('seat-warmer');

  // neon-artist
  if (s.hasSwitchedNeon) unlock('neon-artist');

  // hidden-taste
  if (s.hasBoughtHidden) unlock('hidden-taste');

  // master: all other achievements unlocked
  const nonMaster = ACHIEVEMENTS.filter((a) => a.id !== 'master');
  if (nonMaster.every((a) => s.unlockedAchievements.includes(a.id))) unlock('master');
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
  achievementTimes: (saved as Record<string, unknown>).achievementTimes as Record<string, number> ?? {},
  unlockAchievement: (id) => {
    if (get().unlockedAchievements.includes(id)) return;
    const now = Date.now();
    const unlockedAchievements = [...get().unlockedAchievements, id];
    const achievementTimes = { ...get().achievementTimes, [id]: now };
    set({ unlockedAchievements, achievementTimes });
    saveState({ ...get(), unlockedAchievements, achievementTimes });
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (ach) {
      const rarityLabel = { common: '', rare: ' ✦', epic: ' ✦✦', legendary: ' ✦✦✦' }[ach.rarity];
      get().pushNotification({ textZh: `🏆 成就解锁: ${ach.nameZh}${rarityLabel}`, textEn: `🏆 Achievement: ${ach.nameEn}${rarityLabel}`, category: 'achievement' });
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
    const notifications = [...get().notifications, notification].slice(-20);
    set({ notifications });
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
  hasKnocked: (saved as Record<string, unknown>).hasKnocked === true,
  setHasKnocked: () => {
    if (get().hasKnocked) return;
    set({ hasKnocked: true });
    saveState({ ...get(), hasKnocked: true });
    checkAchievements(get);
  },
  hasEnteredPassword: (saved as Record<string, unknown>).hasEnteredPassword === true,
  setHasEnteredPassword: () => {
    if (get().hasEnteredPassword) return;
    set({ hasEnteredPassword: true });
    saveState({ ...get(), hasEnteredPassword: true });
    checkAchievements(get);
  },
  hasSatDown: (saved as Record<string, unknown>).hasSatDown === true,
  setHasSatDown: () => {
    if (get().hasSatDown) return;
    set({ hasSatDown: true });
    saveState({ ...get(), hasSatDown: true });
    checkAchievements(get);
  },
  hasSwitchedNeon: (saved as Record<string, unknown>).hasSwitchedNeon === true,
  setHasSwitchedNeon: () => {
    if (get().hasSwitchedNeon) return;
    set({ hasSwitchedNeon: true });
    saveState({ ...get(), hasSwitchedNeon: true });
    checkAchievements(get);
  },
  hasBoughtHidden: (saved as Record<string, unknown>).hasBoughtHidden === true,
  setHasBoughtHidden: () => {
    if (get().hasBoughtHidden) return;
    set({ hasBoughtHidden: true });
    saveState({ ...get(), hasBoughtHidden: true });
    checkAchievements(get);
  },
}));
