import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, ACHIEVEMENTS } from '../store/useAppStore';
import { drinks } from '../data/drinks';
import { characters } from '../data/characters';
import styles from './TerminalConsole.module.css';

interface Line { type: 'input' | 'output' | 'error' | 'system'; text: string }

const COMMANDS = [
  'help', 'ls drinks', 'ls chars', 'ls achievements', 'credits', 'stats',
  'scan', 'talk', 'go', 'buy', 'clear', 'exit', 'whoami', 'matrix',
  'hack', 'decode', 'status', 'time', 'fortune', 'ping',
];

const FORTUNES_ZH = [
  '在霓虹灯下，每个人都是主角。',
  '数据不撒谎，但人会。',
  '最深的秘密藏在最亮的灯光里。',
  '一杯酒可以改变一整夜的命运。',
  '赛博空间里没有陌生人，只有还没认识的朋友。',
  '系统说你有潜力。系统从不撒谎。',
  '今天适合尝试一些不寻常的事。',
];

const FORTUNES_EN = [
  'Under neon lights, everyone is the protagonist.',
  'Data never lies, but people do.',
  'The deepest secrets hide in the brightest lights.',
  'One drink can change an entire night.',
  'No strangers in cyberspace, only friends you haven\'t met.',
  'The system says you have potential. It never lies.',
  'Today is a good day to try something unusual.',
];

export default function TerminalConsole() {
  const lang = useAppStore((s) => s.lang);
  const terminalOpen = useAppStore((s) => s.terminalOpen);
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);
  const credits = useAppStore((s) => s.credits);
  const purchasedDrinks = useAppStore((s) => s.purchasedDrinks);
  const charVisits = useAppStore((s) => s.charVisits);
  const unlockedAchievements = useAppStore((s) => s.unlockedAchievements);
  const visitedPages = useAppStore((s) => s.visitedPages);
  const navigate = useNavigate();

  const [lines, setLines] = useState<Line[]>([
    { type: 'system', text: '╔══════════════════════════════════════╗' },
    { type: 'system', text: '║  CYBERPUNK BAR TERMINAL v3.0.77      ║' },
    { type: 'system', text: '║  Type "help" for available commands   ║' },
    { type: 'system', text: '╚══════════════════════════════════════╝' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [, setHistoryIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const addLines = useCallback((newLines: Line[]) => {
    setLines((prev) => [...prev, ...newLines]);
  }, []);

  const execute = useCallback((cmd: string) => {
    const raw = cmd.trim();
    const parts = raw.toLowerCase().split(/\s+/);
    const c = parts[0];
    const out: Line[] = [{ type: 'input', text: `> ${raw}` }];

    switch (c) {
      case 'help':
        out.push({ type: 'output', text: 'Available commands:' });
        out.push({ type: 'output', text: '  help              Show this help' });
        out.push({ type: 'output', text: '  ls drinks         List drink menu' });
        out.push({ type: 'output', text: '  ls chars          List characters' });
        out.push({ type: 'output', text: '  ls achievements   List achievements' });
        out.push({ type: 'output', text: '  credits           Show balance' });
        out.push({ type: 'output', text: '  stats             Show statistics' });
        out.push({ type: 'output', text: '  scan              Scan environment' });
        out.push({ type: 'output', text: '  status            System status' });
        out.push({ type: 'output', text: '  time              Current time' });
        out.push({ type: 'output', text: '  talk <id>         Talk to character' });
        out.push({ type: 'output', text: '  buy <id>          Quick buy a drink' });
        out.push({ type: 'output', text: '  go <page>         Navigate to page' });
        out.push({ type: 'output', text: '  whoami            Who are you?' });
        out.push({ type: 'output', text: '  fortune           Get a fortune' });
        out.push({ type: 'output', text: '  ping              Test connection' });
        out.push({ type: 'output', text: '  clear             Clear terminal' });
        out.push({ type: 'output', text: '  exit              Close terminal' });
        break;
      case 'ls':
        if (parts[1] === 'drinks') {
          const visible = drinks.filter((d) => !d.hidden || unlockedAchievements.includes('connoisseur'));
          out.push({ type: 'system', text: '  ┌──────────────┬──────────────────┬───────┐' });
          out.push({ type: 'system', text: '  │ ID           │ Name             │ Price │' });
          out.push({ type: 'system', text: '  ├──────────────┼──────────────────┼───────┤' });
          visible.forEach((d) => {
            const id = d.id.padEnd(12);
            const name = d.name[lang].padEnd(16);
            const price = `₿${String(d.price).padEnd(5)}`;
            out.push({ type: 'output', text: `  │ ${id} │ ${name} │ ${price} │` });
          });
          out.push({ type: 'system', text: '  └──────────────┴──────────────────┴───────┘' });
        } else if (parts[1] === 'chars' || parts[1] === 'characters') {
          characters.forEach((ch) => {
            const visits = charVisits[ch.id] ?? 0;
            const status = visits > 0 ? `✓ ${visits}x` : '—';
            out.push({ type: 'output', text: `  ${ch.id.padEnd(12)} ${ch.name[lang].padEnd(14)} [${status}]` });
          });
        } else if (parts[1] === 'achievements' || parts[1] === 'ach') {
          ACHIEVEMENTS.forEach((a) => {
            const done = unlockedAchievements.includes(a.id);
            const mark = done ? '✓' : '✗';
            const rarity = { common: '*', rare: '**', epic: '***', legendary: '★★★' }[a.rarity];
            out.push({ type: done ? 'output' : 'error', text: `  [${mark}] ${a.id.padEnd(18)} ${rarity.padEnd(4)} ${done ? (lang === 'zh' ? a.nameZh : a.nameEn) : '???'}` });
          });
        } else {
          out.push({ type: 'error', text: '  Usage: ls drinks | ls chars | ls achievements' });
        }
        break;
      case 'credits':
        out.push({ type: 'output', text: `  Balance: ₿ ${credits}` });
        break;
      case 'stats': {
        const totalBought = Object.values(purchasedDrinks).reduce((a, b) => a + b, 0);
        const uniqueDrinks = Object.keys(purchasedDrinks).length;
        const totalChars = Object.keys(charVisits).length;
        const achCount = unlockedAchievements.length;
        out.push({ type: 'system', text: '  ┌─── PLAYER STATS ───────────────────┐' });
        out.push({ type: 'output', text: `  │ Credits:      ₿${String(credits).padEnd(20)}│` });
        out.push({ type: 'output', text: `  │ Drinks:       ${String(totalBought).padEnd(6)} (${uniqueDrinks} unique)    │` });
        out.push({ type: 'output', text: `  │ Characters:   ${String(totalChars).padEnd(6)}/${characters.length} talked       │` });
        out.push({ type: 'output', text: `  │ Pages:        ${String(visitedPages.length).padEnd(6)}/5 visited        │` });
        out.push({ type: 'output', text: `  │ Achievements: ${String(achCount).padEnd(6)}/${ACHIEVEMENTS.length} unlocked      │` });
        out.push({ type: 'system', text: '  └─────────────────────────────────────┘' });
        break;
      }
      case 'scan': {
        out.push({ type: 'system', text: '  [SCANNING...]' });
        out.push({ type: 'output', text: '  [OK] Neon signs: operational' });
        out.push({ type: 'output', text: '  [OK] Music stage: ready' });
        out.push({ type: 'output', text: '  [OK] Bartender AI: online' });
        out.push({ type: 'output', text: '  [OK] Security: no surveillance detected' });
        out.push({ type: 'error', text: '  [!!] Hidden entities: 2 detected' });
        out.push({ type: 'output', text: '  [OK] Atmosphere: stable' });
        out.push({ type: 'output', text: `  [OK] Connected clients: ${Math.floor(Math.random() * 5) + 3}` });
        break;
      }
      case 'status': {
        const uptime = Math.floor((Date.now() % 86400000) / 1000);
        const h = Math.floor(uptime / 3600);
        const m = Math.floor((uptime % 3600) / 60);
        const s = uptime % 60;
        out.push({ type: 'system', text: '  ┌─── SYSTEM STATUS ─────────────────┐' });
        out.push({ type: 'output', text: `  │ Uptime:  ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}              │` });
        out.push({ type: 'output', text: `  │ CPU:     ${Math.floor(Math.random() * 30 + 40)}%                    │` });
        out.push({ type: 'output', text: `  │ Memory:  ${Math.floor(Math.random() * 20 + 60)}%                    │` });
        out.push({ type: 'output', text: `  │ Network: SECURE                   │` });
        out.push({ type: 'system', text: '  └────────────────────────────────────┘' });
        break;
      }
      case 'time':
        out.push({ type: 'output', text: `  System time: ${new Date().toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')}` });
        out.push({ type: 'output', text: `  Night City local: ${new Date().toLocaleTimeString()}` });
        break;
      case 'talk': {
        const charId = parts[1];
        if (characters.find((ch) => ch.id === charId)) {
          out.push({ type: 'system', text: `  Connecting to ${charId}...` });
          addLines(out);
          setTimeout(() => {
            navigate(`/characters?char=${charId}`);
            setTerminalOpen(false);
          }, 500);
          return;
        }
        out.push({ type: 'error', text: `  Unknown: ${charId}. Available: ${characters.map((c) => c.id).join(', ')}` });
        break;
      }
      case 'buy': {
        const drinkId = parts[1];
        const drink = drinks.find((d) => d.id === drinkId);
        if (!drink) {
          out.push({ type: 'error', text: `  Unknown drink: ${drinkId}. Type "ls drinks"` });
          break;
        }
        if (drink.hidden && !unlockedAchievements.includes('connoisseur')) {
          out.push({ type: 'error', text: '  Access denied. Insufficient clearance.' });
          break;
        }
        if (credits < drink.price) {
          out.push({ type: 'error', text: `  Insufficient credits. Need ₿${drink.price}, have ₿${credits}` });
          break;
        }
        out.push({ type: 'system', text: `  Processing purchase: ${drink.name[lang]}...` });
        addLines(out);
        setTimeout(() => {
          navigate('/drinks');
          setTerminalOpen(false);
        }, 800);
        return;
      }
      case 'go': {
        const pageMap: Record<string, string> = { bar: '/bar', drinks: '/drinks', characters: '/characters', chars: '/characters', world: '/world', entrance: '/', exit: '/', home: '/' };
        const target = pageMap[parts[1]];
        if (target) {
          out.push({ type: 'system', text: `  Navigating to ${parts[1]}...` });
          addLines(out);
          setTimeout(() => {
            navigate(target);
            setTerminalOpen(false);
          }, 400);
          return;
        }
        out.push({ type: 'error', text: `  Unknown page: ${parts[1]}. Try: bar, drinks, characters, world, home` });
        break;
      }
      case 'whoami':
        out.push({ type: 'system', text: '  ┌─── IDENTITY ──────────────────────┐' });
        out.push({ type: 'output', text: '  │ Codename:  VISITOR_2077           │' });
        out.push({ type: 'output', text: '  │ Clearance: LEVEL-3                │' });
        out.push({ type: 'output', text: `  │ Status:    ${credits > 100 ? 'ACTIVE' : 'LOW CREDITS'}              │` });
        out.push({ type: 'output', text: `  │ Visits:    ${visitedPages.length}/5 locations             │` });
        out.push({ type: 'system', text: '  └────────────────────────────────────┘' });
        break;
      case 'fortune': {
        const fortunes = lang === 'zh' ? FORTUNES_ZH : FORTUNES_EN;
        out.push({ type: 'system', text: '  🔮 Fortune cookie says:' });
        out.push({ type: 'output', text: `  "${fortunes[Math.floor(Math.random() * fortunes.length)]}"` });
        break;
      }
      case 'ping':
        out.push({ type: 'system', text: '  Pinging night-city.core...' });
        addLines(out);
        setTimeout(() => {
          const ms = Math.floor(Math.random() * 40 + 5);
          addLines([
            { type: 'output', text: `  Reply from 207.7.77.7: time=${ms}ms TTL=64` },
            { type: 'output', text: `  Reply from 207.7.77.7: time=${ms + 2}ms TTL=64` },
            { type: 'output', text: `  Reply from 207.7.77.7: time=${ms - 1}ms TTL=64` },
            { type: 'system', text: `  --- night-city.core ping statistics ---` },
            { type: 'output', text: `  3 packets sent, 3 received, 0% loss` },
          ]);
        }, 600);
        return;
      case 'matrix':
        out.push({ type: 'output', text: '  Wake up, Neo...' });
        out.push({ type: 'output', text: '  The Matrix has you...' });
        out.push({ type: 'output', text: '  Follow the white rabbit.' });
        out.push({ type: 'system', text: '  Knock, knock, Visitor.' });
        break;
      case 'hack': {
        out.push({ type: 'error', text: '  [WARNING] Unauthorized access attempt detected' });
        out.push({ type: 'error', text: '  [WARNING] ICE protocol engaged' });
        out.push({ type: 'system', text: '  ...just kidding. Nice try though. 👾' });
        break;
      }
      case 'decode': {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let encoded = '';
        for (let i = 0; i < 24; i++) encoded += chars[Math.floor(Math.random() * chars.length)];
        out.push({ type: 'system', text: '  Decoding intercepted transmission...' });
        out.push({ type: 'output', text: `  > ${encoded}` });
        out.push({ type: 'output', text: `  > Translation: "The bartender knows more than they let on."` });
        break;
      }
      case 'clear':
        setLines([]);
        return;
      case 'exit':
        setTerminalOpen(false);
        return;
      case '':
        break;
      default:
        out.push({ type: 'error', text: `  Unknown command: ${c}. Type "help" for commands` });
    }
    setLines((prev) => [...prev, ...out]);
  }, [lang, credits, purchasedDrinks, charVisits, unlockedAchievements, visitedPages, navigate, setTerminalOpen, addLines]);

  const handleSubmit = useCallback(() => {
    if (!input.trim()) return;
    setHistory((prev) => [input, ...prev].slice(0, 50));
    setHistoryIdx(-1);
    execute(input);
    setInput('');
  }, [input, execute]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHistoryIdx((prev) => {
        const next = Math.min(prev + 1, history.length - 1);
        if (history[next]) setInput(history[next]);
        return next;
      });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHistoryIdx((prev) => {
        const next = Math.max(prev - 1, -1);
        setInput(next >= 0 && history[next] ? history[next] : '');
        return next;
      });
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.toLowerCase();
      const match = COMMANDS.find((c) => c.startsWith(partial) && c !== partial);
      if (match) setInput(match);
    }
  }, [handleSubmit, history, input]);

  if (!terminalOpen) return null;

  return (
    <div className={styles.overlay} onClick={() => setTerminalOpen(false)}>
      <div className={styles.console} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.dot} style={{ background: '#39ff14' }} />
            <span>TERMINAL v3.0.77</span>
          </div>
          <div className={styles.headerRight}>
            <span className={styles.headerInfo}>{unlockedAchievements.length}/{ACHIEVEMENTS.length} ★</span>
            <button className={styles.closeBtn} onClick={() => setTerminalOpen(false)}>✕</button>
          </div>
        </div>
        <div className={styles.body} ref={scrollRef}>
          {lines.map((l, i) => (
            <div key={i} className={`${styles.line} ${
              l.type === 'input' ? styles.inputLine :
              l.type === 'error' ? styles.errorLine :
              l.type === 'system' ? styles.systemLine :
              styles.outputLine
            }`}>
              {l.text}
            </div>
          ))}
        </div>
        <div className={styles.inputRow}>
          <span className={styles.prompt}>❯</span>
          <input
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            placeholder="type help..."
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <div className={styles.scanlines} />
      </div>
    </div>
  );
}
