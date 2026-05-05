export interface Character {
  id: string;
  name: { zh: string; en: string };
  role: { zh: string; en: string };
  avatar: string;
  dialogues: { zh: string; en: string }[];
}

export const characters: Character[] = [
  {
    id: 'bartender',
    name: { zh: '老K', en: 'Old K' },
    role: { zh: '调酒师 / 前黑客', en: 'Bartender / Ex-Hacker' },
    avatar: '🧑‍🍳',
    dialogues: [
      { zh: '又来了？还是老样子？', en: "Back again? The usual?" },
      { zh: '这杯"霓虹烈焰"是我新调的，尝尝？', en: 'This "Neon Blaze" is my new creation. Wanna try?' },
      { zh: '十年前我黑进了荒坂塔的主机…后来就退隐了。', en: 'Ten years ago I hacked Arasaka Tower... then I retired.' },
      { zh: '这里安全，没有监控。放心喝。', en: "This place is safe. No surveillance. Drink easy." },
    ],
  },
  {
    id: 'fixer',
    name: { zh: '银手', en: 'Silver Hand' },
    role: { zh: '中间人 / 情报贩子', en: 'Fixer / Info Broker' },
    avatar: '🤖',
    dialogues: [
      { zh: '有活儿要干？来对了地方。', en: "Got a job? You're in the right place." },
      { zh: '夜之城从来不缺麻烦，缺的是胆子。', en: "Night City never runs out of trouble. Just guts." },
      { zh: '最近有个公司狗出了大价钱买你的头…开玩笑的。', en: "A corpo put a big bounty on your head... just kidding." },
    ],
  },
  {
    id: 'netrunner',
    name: { zh: '幽兰', en: 'Orchid' },
    role: { zh: '网络行者', en: 'Netrunner' },
    avatar: '👩‍💻',
    dialogues: [
      { zh: '嘘…别打扰我，我正在深网里。', en: "Shh... don't bother me. I'm in the deep net." },
      { zh: '网络里有一种酒叫"数据之泉"，比这里的好喝。', en: "There's a drink in the net called 'Data Spring'. Better than here." },
      { zh: '看到了吗？那些灯光里藏着信息。', en: "See? There's information hidden in those lights." },
    ],
  },
  {
    id: 'nomad',
    name: { zh: '灰尘', en: 'Dust' },
    role: { zh: '流浪者 / 机械师', en: 'Nomad / Mechanic' },
    avatar: '🛵',
    dialogues: [
      { zh: '城里的酒太贵了，但这里的还行。', en: "City drinks are too expensive, but these are alright." },
      { zh: '我的车停在后面，需要改装可以找我。', en: "My ride's out back. Need mods, come to me." },
      { zh: '沙漠里的日出比霓虹灯好看多了。', en: "Sunrise in the desert beats neon lights any day." },
    ],
  },
];
