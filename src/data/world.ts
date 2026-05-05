export interface WorldEntry {
  id: string;
  title: { zh: string; en: string };
  content: { zh: string; en: string };
  icon: string;
}

export const worldEntries: WorldEntry[] = [
  {
    id: 'night-city',
    title: { zh: '夜之城', en: 'Night City' },
    content: {
      zh: '夜之城，一座建在加州废墟上的巨型都市。这里是科技与堕落的交汇点，巨型企业统治着一切，而底层人民在霓虹灯下挣扎求生。赛博朋克酒吧隐藏在城市最深的地下层，是亡命之徒和梦想家的避风港。',
      en: 'Night City, a megalopolis built on California\'s ruins. Where technology meets depravity, megacorps rule all while the underclass struggles under neon lights. The Cyberpunk Bar hides in the city\'s deepest underground — a haven for outlaws and dreamers.',
    },
    icon: '🏙️',
  },
  {
    id: 'megacorps',
    title: { zh: '巨型企业', en: 'Megacorps' },
    content: {
      zh: '荒坂、军用科技、康陶——三大巨头控制着世界的命脉。它们拥有私人军队、卫星网络和数以万亿计的加密货币。在这个世界，企业就是政府，合同就是法律。',
      en: 'Arasaka, Militech, Kang Tao — the Big Three control the world\'s pulse. Private armies, satellite networks, trillions in crypto. Here, corporations ARE government. Contracts ARE law.',
    },
    icon: '🏢',
  },
  {
    id: 'cyberware',
    title: { zh: '义体改造', en: 'Cyberware' },
    content: {
      zh: '义体是夜之城的日常生活。从光学植入体到完全义体化，人们用金属和芯片替换自己的血肉。但每一次改造都要付出代价——人性。改造越多，离"赛博精神病"就越近。',
      en: 'Cyberware is daily life in Night City. From optical implants to full-body conversion, people replace flesh with metal and chips. But every mod has a price — humanity. The more chrome, the closer to cyberpsychosis.',
    },
    icon: '🦾',
  },
  {
    id: 'net',
    title: { zh: '网络空间', en: 'Cyberspace' },
    content: {
      zh: '旧网在第四次企业战争中崩溃后，新的网络由AI和数据幽灵统治。网络行人们用他们的义体大脑在这些数字废墟中穿行，窃取秘密，寻找传说中的"数据天堂"。',
      en: 'After the old net collapsed in the 4th Corporate War, the new network is ruled by AIs and data ghosts. Netrunners navigate these digital ruins with cyber-brains, stealing secrets, seeking the legendary "Data Paradise."',
    },
    icon: '🌐',
  },
  {
    id: 'the-bar',
    title: { zh: '赛博朋克酒吧', en: 'The Cyberpunk Bar' },
    content: {
      zh: '隐藏在地下三层的一条废弃通道尽头，没有招牌，没有广告。只有一扇闪烁着紫色霓虹的金属门。这里是黑客、雇佣兵、网络行人和流浪者的集会地。在这里，加密货币是唯一的货币，而故事是最好的通行证。',
      en: 'Hidden at the end of an abandoned corridor on B3. No sign, no ads. Just a metal door flickering with purple neon. Hackers, mercs, netrunners, and nomads gather here. Crypto is the only currency. Stories are the best pass.',
    },
    icon: '🍺',
  },
];
