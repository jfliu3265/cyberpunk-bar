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
  'entrance.neonBar': { zh: '🍺 酒吧', en: '🍺 BAR' },
  'entrance.accessTerminal': { zh: '门禁系统', en: 'ACCESS TERMINAL' },
  'entrance.confirm': { zh: '确认', en: 'OK' },
  'entrance.accessDenied': { zh: '❌ 密码错误，再试一次', en: '❌ ACCESS DENIED' },
  'entrance.passwordHint': { zh: '提示: 年份 / 赛博 / 霓虹 / 酒吧', en: 'Hint: year / cyber / neon / bar' },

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
  'characters.crossHint': { zh: '点击另一个角色发起联动对话', en: 'Tap another character for cross-talk' },
  'characters.thinking': { zh: '正在思考…', en: 'Thinking...' },
  'characters.inputPlaceholder': { zh: '输入你想说的话…', en: 'Type your message...' },
  'characters.send': { zh: '发送', en: 'SEND' },

  // Bar scene
  'bar.hintDoor': { zh: '[E] 离开酒吧', en: '[E] EXIT' },
  'bar.hintBar': { zh: '[E] 吧台 · 查看酒单', en: '[E] BAR · DRINKS' },
  'bar.hintStage': { zh: '[E] ♪ 音乐舞台', en: '[E] ♪ MUSIC STAGE' },
  'bar.hintOccupied': { zh: '已占用', en: 'OCCUPIED' },
  'bar.hintNeon': { zh: '[E] 切换霓虹灯', en: '[E] SWITCH NEON' },
  'bar.hintStool': { zh: '[E] 坐下', en: '[E] SIT DOWN' },
  'bar.hintTalk': { zh: '[E] 与{name}对话', en: '[E] Talk to {name}' },
  'bar.bartender': { zh: '老K', en: 'Old K' },
  'bar.nowPlaying': { zh: '正在播放...', en: 'Now Playing...' },
  'bar.seatText': { zh: '你坐在了吧台前，老K看着你...', en: 'You sit at the bar. Old K looks at you...' },
  'bar.seatDrinks': { zh: '查看酒单', en: 'DRINKS' },
  'bar.seatTalk': { zh: '和老K聊天', en: 'TALK' },
  'bar.seatStand': { zh: '站起来', en: 'STAND' },
  'bar.controls': { zh: 'WASD/方向键 移动 · E 互动', en: 'WASD/Arrows to move · E to interact' },

  // Errors
  'error.signalInterference': { zh: '…信号干扰，再说一次？', en: '...Signal interference. Say that again?' },

  // World
  'world.title': { zh: '世界设定', en: 'WORLD LORE' },

  // Notifications
  'notify.title': { zh: '通知中心', en: 'NOTIFICATIONS' },
  'notify.empty': { zh: '暂无通知', en: 'No notifications' },
};

export function t(key: string, lang: Lang, params?: Record<string, string>): string {
  let text = translations[key]?.[lang] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, v);
    }
  }
  return text;
}
