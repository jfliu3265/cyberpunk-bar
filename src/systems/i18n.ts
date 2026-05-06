export type Lang = 'zh' | 'en';

const translations: Record<string, Record<Lang, string>> = {
  // Nav
  'nav.entrance': { zh: '入口', en: 'Entrance' },
  'nav.bar': { zh: '酒吧', en: 'Bar' },
  'nav.drinks': { zh: '酒单', en: 'Drinks' },
  'nav.characters': { zh: '人物', en: 'Characters' },
  'nav.world': { zh: '世界', en: 'World' },

  // Entrance
  'entrance.title': { zh: '赛博朋克酒吧', en: 'CYBERPUNK BAR' },
  'entrance.subtitle': { zh: '欢迎来到 2077 年的地下酒吧', en: 'Welcome to the Underground Bar, 2077' },
  'entrance.enter': { zh: '[ 推门进入 ]', en: '[ Enter ]' },

  // Drinks
  'drinks.title': { zh: '数字酒单', en: 'DIGITAL DRINK MENU' },
  'drinks.balance': { zh: '余额', en: 'BALANCE' },
  'drinks.buy': { zh: '购买', en: 'BUY' },
  'drinks.noCredits': { zh: '余额不足', en: 'INSUFFICIENT' },
  'drinks.cheers': { zh: '干杯！', en: 'Cheers!' },
  'drinks.hiddenTitle': { zh: '特调酒单', en: 'SPECIAL MENU' },
  'drinks.locked': { zh: '??? 未解锁', en: '??? LOCKED' },

  // Characters
  'characters.title': { zh: '酒吧常客', en: 'BAR REGULARS' },

  // World
  'world.title': { zh: '世界设定', en: 'WORLD LORE' },

  // Notifications
  'notify.title': { zh: '通知中心', en: 'NOTIFICATIONS' },
  'notify.empty': { zh: '暂无通知', en: 'No notifications' },
};

export function t(key: string, lang: Lang): string {
  return translations[key]?.[lang] ?? key;
}
