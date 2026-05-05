export interface Drink {
  id: string;
  name: { zh: string; en: string };
  description: { zh: string; en: string };
  color: string;
  glowColor: string;
  price: string;
  ingredients: { zh: string; en: string };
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
    price: '₿ 45.00',
    ingredients: { zh: '液态霓虹 / 合成伏特加 / 蓝焰精华', en: 'Liquid Neon / Synthetic Vodka / Blue Flame Essence' },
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
    price: '₿ 38.50',
    ingredients: { zh: '矩阵液 / 数字薄荷 / 绿色荧光素', en: 'Matrix Fluid / Digital Mint / Green Fluorophore' },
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
    price: '₿ 52.00',
    ingredients: { zh: '虚空精华 / 时间结晶 / 紫色梦露', en: 'Void Essence / Time Crystal / Purple Nectar' },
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
    price: '₿ 30.00',
    ingredients: { zh: '铁锈朗姆 / 芯片碎片 / 橙色电浆', en: 'Rust Rum / Chip Fragments / Orange Plasma' },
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
    price: '₿ 42.00',
    ingredients: { zh: '故障液 / 不稳定粒子 / 彩虹芯片', en: 'Glitch Fluid / Unstable Particles / Rainbow Chip' },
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
    price: '₿ 35.00',
    ingredients: { zh: '酸性蒸馏液 / 雨水提取物 / 黄色警示素', en: 'Acid Distillate / Rain Extract / Yellow Warning Pigment' },
  },
];
