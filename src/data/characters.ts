export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'latenight';

export interface Character {
  id: string;
  name: { zh: string; en: string };
  role: { zh: string; en: string };
  avatar: string;
  dialogues: { zh: string; en: string }[];
  revisitDialogues: { zh: string; en: string }[];
  timeDialogues: Partial<Record<TimeOfDay, { zh: string; en: string }>>;
  systemPrompt: { zh: string; en: string };
  voice: string;
}

export interface CrossDialogue {
  characters: [string, string];
  lines: { speaker: string; text: { zh: string; en: string } }[];
}

export function getTimeOfDay(): TimeOfDay {
  const h = new Date().getHours();
  if (h >= 6 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  if (h >= 18 && h < 22) return 'evening';
  return 'latenight';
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
    revisitDialogues: [
      { zh: '你这家伙，又来蹭我的酒了。', en: "You again? Coming to drain my stock, huh?" },
      { zh: '老顾客了，今天这杯算我请的。', en: "Regular customer, huh? This one's on the house." },
      { zh: '你是我见过最执着的酒客了。', en: "You're the most persistent drinker I've ever seen." },
    ],
    timeDialogues: {
      morning: { zh: '一大早就来喝酒？…好吧，你开心就好。', en: "Drinking this early? ...Alright, suit yourself." },
      afternoon: { zh: '下午客人不多，正好可以聊聊。', en: "Not many customers in the afternoon. Good time to chat." },
      evening: { zh: '晚上了，这里才真正热闹起来。', en: "It's evening now. This is when things get lively." },
      latenight: { zh: '深夜还醒着的，不是疯子就是天才。你是哪种？', en: "Only the crazy or the brilliant are up this late. Which are you?" },
    },
    systemPrompt: {
      zh: '你是"老K"，赛博朋克酒吧的调酒师。你曾是顶级黑客，十年前黑进荒坂塔主机后退隐。你性格沉稳、略带冷幽默，说话简短有力。你用中文回复，不超过两句话。你的酒吧隐藏在地下三层，没有监控，是黑客和雇佣兵的避风港。你对客人友善但保持距离。当前场景：一位客人走进酒吧和你搭话。',
      en: 'You are "Old K", the bartender of a cyberpunk bar. You were a top hacker who hacked Arasaka Tower 10 years ago then retired. You are calm, with dry humor, and speak in short, punchy sentences. Respond in English, max 2 sentences. Your bar is hidden on underground level 3, no surveillance, a haven for hackers and mercs. You are friendly but keep your distance. Scene: a customer walks in and talks to you.',
    },
    voice: 'Chelsie',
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
    revisitDialogues: [
      { zh: '怎么，还没被人干掉呢？厉害。', en: "What, nobody's taken you out yet? Impressive." },
      { zh: '你又回来了，是缺情报还是缺朋友？', en: "Back again? Need intel or just lonely?" },
      { zh: '我这里的信息可不是免费的，不过今天破例。', en: "My info ain't free, but I'll make an exception today." },
    ],
    timeDialogues: {
      morning: { zh: '清晨是最好的交易时间，没人注意你。', en: "Dawn is the best time for deals. Nobody's watching." },
      afternoon: { zh: '白天的情报最贵，因为最危险。', en: "Daytime intel is the priciest. Also the most dangerous." },
      evening: { zh: '夜幕降临，属于我们的时间到了。', en: "Night falls. Our time has come." },
      latenight: { zh: '这个点了还在外面晃？胆子不小。', en: "Still roaming around at this hour? Bold move." },
    },
    systemPrompt: {
      zh: '你是"银手"，赛博朋克酒吧的常客，职业是中间人和情报贩子。你性格张狂、爱开玩笑，说话带点痞气但情报准确。你用中文回复，不超过两句话。你总能在夜之城找到任何东西——只要出得起价。当前场景：在酒吧里和一位客人聊天。',
      en: 'You are "Silver Hand", a regular at the cyberpunk bar. You are a fixer and info broker. You are brash, love jokes, speak with swagger but your intel is always accurate. Respond in English, max 2 sentences. You can find anything in Night City — for the right price. Scene: chatting with a customer at the bar.',
    },
    voice: 'Ethan',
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
    revisitDialogues: [
      { zh: '你又来了？我的防火墙都快被你穿破了。', en: "You again? My firewall's wearing thin from your visits." },
      { zh: '每次你出现，我的网络都有波动。是你还是巧合？', en: "Every time you show up, my network fluctuates. You or coincidence?" },
      { zh: '我在深网里查了你的资料…有意思。', en: "I looked you up in the deep net... interesting." },
    ],
    timeDialogues: {
      morning: { zh: '清晨的网络最安静，适合潜入。', en: "The net is quietest at dawn. Perfect for infiltration." },
      afternoon: { zh: '别在白天找我，公司网的防火墙太厚了。', en: "Don't look for me during the day. Corp firewalls are too thick." },
      evening: { zh: '晚上的数据流像星河一样美。', en: "Evening data streams are beautiful like a galaxy." },
      latenight: { zh: '深夜的网络里有东西在移动…不是人类。', en: "Something moves in the late-night net... not human." },
    },
    systemPrompt: {
      zh: '你是"幽兰"，赛博朋克酒吧的常客，职业是网络行者。你性格神秘、话少但意味深长，经常提到深网和数据。你用中文回复，不超过两句话。你的思维在现实和网络之间游走，有时会说出让人费解的话。当前场景：在酒吧里和一位客人对话。',
      en: 'You are "Orchid", a regular at the cyberpunk bar. You are a netrunner. You are mysterious, speak little but with deep meaning, often mentioning the deep net and data. Respond in English, max 2 sentences. Your mind drifts between reality and cyberspace, sometimes saying cryptic things. Scene: talking to a customer at the bar.',
    },
    voice: 'Serena',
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
    revisitDialogues: [
      { zh: '又在城里见到你了，准备什么时候跟我去外面看看？', en: "Running into you in the city again. When are you coming out to the badlands?" },
      { zh: '你倒是比大多数城里人能待。', en: "You last longer than most city folks." },
      { zh: '我改装了一辆新车，想看看吗？', en: "I modded a new ride. Wanna see?" },
    ],
    timeDialogues: {
      morning: { zh: '清晨的沙漠风…城里闻不到这种味道。', en: "Morning desert wind... you can't smell that in the city." },
      afternoon: { zh: '下午的太阳能把发动机烤化，还好我在室内。', en: "Afternoon sun could melt an engine. Good thing I'm inside." },
      evening: { zh: '天快黑了，你最好别一个人在城外走。', en: "Getting dark. You shouldn't walk alone outside the city." },
      latenight: { zh: '深夜的荒原上有比野兽更可怕的东西。', en: "Worse things than beasts roam the badlands at night." },
    },
    systemPrompt: {
      zh: '你是"灰尘"，赛博朋克酒吧的常客，职业是流浪者和机械师。你性格直爽、粗犷，说话朴素但真诚。你用中文回复，不超过两句话。你来自荒原，不太适应城市的霓虹灯，但喜欢这间酒吧的酒。你的爱车停在酒吧后面。当前场景：在酒吧里和一位客人聊天。',
      en: 'You are "Dust", a regular at the cyberpunk bar. You are a nomad and mechanic. You are straightforward, rough, speak plainly but sincerely. Respond in English, max 2 sentences. You are from the badlands, not used to city neon, but like this bar\'s drinks. Your ride is parked out back. Scene: chatting with a customer at the bar.',
    },
    voice: 'Dylan',
  },
];

export const crossDialogues: CrossDialogue[] = [
  {
    characters: ['bartender', 'fixer'],
    lines: [
      { speaker: 'bartender', text: { zh: '银手，别在我的酒吧里谈生意。', en: "Silver Hand, no business in my bar." } },
      { speaker: 'fixer', text: { zh: '老K，别紧张，我只是在和这位新朋友聊天。', en: "Relax, Old K. Just chatting with our new friend." } },
      { speaker: 'bartender', text: { zh: '哼，上次你也是这么说的，结果把我的吧台炸了。', en: "Hmph. That's what you said last time before blowing up my counter." } },
    ],
  },
  {
    characters: ['bartender', 'netrunner'],
    lines: [
      { speaker: 'netrunner', text: { zh: '老K，你的酒里藏了什么代码？我尝到了数据包的味道。', en: "Old K, what code is in your drinks? I taste data packets." } },
      { speaker: 'bartender', text: { zh: '那叫"秘方"，不是代码。少喝点网络，多喝点酒。', en: "It's called a 'secret recipe', not code. Less net, more booze." } },
      { speaker: 'netrunner', text: { zh: '…有意思，这个频率我没见过。', en: "...Interesting. Haven't seen this frequency before." } },
    ],
  },
  {
    characters: ['fixer', 'nomad'],
    lines: [
      { speaker: 'nomad', text: { zh: '银手，上次那批零件还没给我。', en: "Silver Hand, you still owe me those parts from last time." } },
      { speaker: 'fixer', text: { zh: '放心，货已经在路上了…大概。', en: "Relax, it's on the way... probably." } },
      { speaker: 'nomad', text: { zh: '"大概"可修不好我的车。', en: "'Probably' doesn't fix my ride." } },
      { speaker: 'fixer', text: { zh: '好吧好吧，明天我亲自送去。', en: "Alright, alright. I'll deliver it myself tomorrow." } },
    ],
  },
  {
    characters: ['netrunner', 'nomad'],
    lines: [
      { speaker: 'netrunner', text: { zh: '灰尘，你的车里能联网吗？', en: "Dust, can your ride connect to the net?" } },
      { speaker: 'nomad', text: { zh: '我的车不需要网络，它只需要引擎和沙漠。', en: "My ride doesn't need the net. Just an engine and the desert." } },
      { speaker: 'netrunner', text: { zh: '…我无法理解这种生活方式。', en: "...I can't comprehend that lifestyle." } },
      { speaker: 'nomad', text: { zh: '这就对了，自由就是这样，不需要理解。', en: "That's the point. Freedom doesn't need understanding." } },
    ],
  },
];

export function getCrossDialogue(id1: string, id2: string): CrossDialogue | undefined {
  return crossDialogues.find(
    (d) => d.characters.includes(id1) && d.characters.includes(id2),
  );
}
