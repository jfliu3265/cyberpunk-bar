export interface Drink {
  id: string;
  name: { zh: string; en: string };
  description: { zh: string; en: string };
  color: string;
  glowColor: string;
  price: number;
  ingredients: { zh: string; en: string };
  hidden?: boolean;
  unlockAt?: number;
  reaction?: { zh: string; en: string };
}

export const drinks: Drink[] = [
  {
    id: 'neon-blaze',
    name: { zh: '霓虹烈焰', en: 'Neon Blaze' },
    description: {
      zh: '由液态霓虹和合成伏特加调制，杯口冒着蓝色火焰',
      en: 'Liquid neon mixed with synthetic vodka, topped with blue flames',
    },
    color: '#00f0ff',
    glowColor: '#00f0ff88',
    price: 45,
    ingredients: { zh: '液态霓虹 / 合成伏特加 / 蓝焰精华', en: 'Liquid Neon / Synthetic Vodka / Blue Flame Essence' },
    reaction: { zh: '老K：有品味，这杯是我的得意之作。', en: 'Old K: Good taste. This one\'s my masterpiece.' },
  },
  {
    id: 'matrix-dream',
    name: { zh: '矩阵之梦', en: 'Matrix Dream' },
    description: {
      zh: '翠绿色的数字流饮品，每一口都是一段代码',
      en: 'Emerald digital stream drink — every sip is a line of code',
    },
    color: '#39ff14',
    glowColor: '#39ff1488',
    price: 38,
    ingredients: { zh: '矩阵液 / 数字薄荷 / 绿色荧光素', en: 'Matrix Fluid / Digital Mint / Green Fluorophore' },
    reaction: { zh: '幽兰：这杯的频率…和深网很像。', en: 'Orchid: This frequency... reminds me of the deep net.' },
  },
  {
    id: 'void-walker',
    name: { zh: '虚空行者', en: 'Void Walker' },
    description: {
      zh: '深邃的紫色液体，据说能让人短暂看到未来',
      en: 'Deep purple liquid said to grant brief visions of the future',
    },
    color: '#bf00ff',
    glowColor: '#bf00ff88',
    price: 52,
    ingredients: { zh: '虚空精华 / 时间结晶 / 紫色梦露', en: 'Void Essence / Time Crystal / Purple Nectar' },
    reaction: { zh: '灰尘：我看见了…沙漠尽头的光。', en: 'Dust: I saw... light at the end of the desert.' },
  },
  {
    id: 'rust-chip',
    name: { zh: '锈芯片', en: 'Rust Chip' },
    description: {
      zh: '橙红色的机械风味鸡尾酒，入口像电流穿过',
      en: 'Orange-red mechanical cocktail that hits like an electric current',
    },
    color: '#ff6600',
    glowColor: '#ff660088',
    price: 30,
    ingredients: { zh: '铁锈朗姆 / 芯片碎片 / 橙色电浆', en: 'Rust Rum / Chip Fragments / Orange Plasma' },
    reaction: { zh: '银手：够劲！再来一杯？', en: 'Silver Hand: Now that\'s a kick! Another round?' },
  },
  {
    id: 'glitch-cocktail',
    name: { zh: '故障鸡尾酒', en: 'Glitch Cocktail' },
    description: {
      zh: '颜色不断跳变的饮品，喝下去会有短暂的视觉故障感',
      en: 'A color-shifting drink that causes brief visual glitches',
    },
    color: '#ff0080',
    glowColor: '#ff008088',
    price: 42,
    ingredients: { zh: '故障液 / 不稳定粒子 / 彩虹芯片', en: 'Glitch Fluid / Unstable Particles / Rainbow Chip' },
    reaction: { zh: '幽兰：系统检测到…异常波动。', en: 'Orchid: Anomalous fluctuation detected...' },
  },
  {
    id: 'rain-acid',
    name: { zh: '酸雨', en: 'Acid Rain' },
    description: {
      zh: '荧光黄色的强效饮品，以夜之城酸雨为灵感',
      en: 'Neon yellow potent drink inspired by Night City acid rain',
    },
    color: '#ccff00',
    glowColor: '#ccff0088',
    price: 35,
    ingredients: { zh: '酸性蒸馏液 / 雨水提取物 / 黄色警示素', en: 'Acid Distillate / Rain Extract / Yellow Warning Pigment' },
    reaction: { zh: '灰尘：让我想起了外面的雨季。', en: 'Dust: Reminds me of the rainy season outside.' },
  },
  {
    id: 'quantum-echo',
    name: { zh: '量子回响', en: 'Quantum Echo' },
    description: {
      zh: '在两个平行现实之间共振的特调，每口味道都不同',
      en: 'A special blend resonating between parallel realities — every sip tastes different',
    },
    color: '#00ffcc',
    glowColor: '#00ffcc88',
    price: 88,
    ingredients: { zh: '量子泡沫 / 平行态浓缩液 / 时间残响', en: 'Quantum Foam / Parallel State Concentrate / Time Echo' },
    hidden: true,
    unlockAt: 5,
    reaction: { zh: '老K：这杯…连我都只调过三次。', en: 'Old K: This one... I\'ve only made it three times.' },
  },
  {
    id: 'dark-matter',
    name: { zh: '暗物质', en: 'Dark Matter' },
    description: {
      zh: '传说中的终极饮品，据说喝过的人都会消失三天',
      en: 'The legendary ultimate drink — those who taste it vanish for three days',
    },
    color: '#ff0040',
    glowColor: '#ff004088',
    price: 120,
    ingredients: { zh: '坍缩星尘 / 反物质精华 / 暗能量结晶', en: 'Collapsed Stardust / Antimatter Essence / Dark Energy Crystal' },
    hidden: true,
    unlockAt: 10,
    reaction: { zh: '银手：你确定？上一次喝这个的人…再也没回来。', en: 'Silver Hand: You sure? Last person who drank this... never came back.' },
  },
];
