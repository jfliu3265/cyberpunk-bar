import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, ACHIEVEMENTS } from '../store/useAppStore';
import { drinks } from '../data/drinks';
import { characters } from '../data/characters';
import styles from './TerminalConsole.module.css';

interface Line { type: 'input' | 'output'; text: string }

export default function TerminalConsole() {
  const lang = useAppStore((s) => s.lang);
  const terminalOpen = useAppStore((s) => s.terminalOpen);
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);
  const credits = useAppStore((s) => s.credits);
  const purchasedDrinks = useAppStore((s) => s.purchasedDrinks);
  const charVisits = useAppStore((s) => s.charVisits);
  const unlockedAchievements = useAppStore((s) => s.unlockedAchievements);
  const navigate = useNavigate();

  const [lines, setLines] = useState<Line[]>([
    { type: 'output', text: '> CYBERPUNK BAR TERMINAL v2.0.77' },
    { type: 'output', text: '> Type "help" for commands' },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const execute = useCallback((cmd: string) => {
    const parts = cmd.trim().toLowerCase().split(/\s+/);
    const c = parts[0];
    const out: Line[] = [{ type: 'input', text: `> ${cmd}` }];

    switch (c) {
      case 'help':
        out.push({ type: 'output', text: 'Commands: help, ls drinks, ls chars, credits, stats, scan, talk <id>, go <page>, clear, exit' });
        break;
      case 'ls':
        if (parts[1] === 'drinks') {
          drinks.filter((d) => !d.hidden).forEach((d) => {
            out.push({ type: 'output', text: `  ${d.id.padEnd(16)} ${d.name[lang].padEnd(12)} ₿${d.price}` });
          });
        } else if (parts[1] === 'chars' || parts[1] === 'characters') {
          characters.forEach((ch) => {
            out.push({ type: 'output', text: `  ${ch.id.padEnd(12)} ${ch.name[lang]} (visits: ${charVisits[ch.id] ?? 0})` });
          });
        } else {
          out.push({ type: 'output', text: 'Usage: ls drinks | ls chars' });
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
        out.push({ type: 'output', text: `  Drinks bought: ${totalBought} (${uniqueDrinks} unique)` });
        out.push({ type: 'output', text: `  Characters talked: ${totalChars}/${characters.length}` });
        out.push({ type: 'output', text: `  Achievements: ${achCount}/${ACHIEVEMENTS.length}` });
        break;
      }
      case 'scan':
        out.push({ type: 'output', text: '  Scanning environment...' });
        out.push({ type: 'output', text: '  [OK] Neon signs: operational' });
        out.push({ type: 'output', text: '  [OK] Music stage: ready' });
        out.push({ type: 'output', text: '  [OK] Security: no surveillance detected' });
        out.push({ type: 'output', text: '  [!!] Hidden entities: 2 detected' });
        break;
      case 'talk': {
        const charId = parts[1];
        if (characters.find((ch) => ch.id === charId)) {
          navigate(`/characters?char=${charId}`);
          setTerminalOpen(false);
          return;
        }
        out.push({ type: 'output', text: `  Unknown character: ${charId}. Try: ${characters.map((c) => c.id).join(', ')}` });
        break;
      }
      case 'go': {
        const pageMap: Record<string, string> = { bar: '/bar', drinks: '/drinks', characters: '/characters', chars: '/characters', world: '/world', entrance: '/', exit: '/' };
        const target = pageMap[parts[1]];
        if (target) { navigate(target); setTerminalOpen(false); return; }
        out.push({ type: 'output', text: `  Unknown page: ${parts[1]}. Try: bar, drinks, characters, world` });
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
        out.push({ type: 'output', text: `  Unknown command: ${c}. Type "help"` });
    }
    setLines((prev) => [...prev, ...out]);
  }, [lang, credits, purchasedDrinks, charVisits, unlockedAchievements, navigate, setTerminalOpen]);

  const handleSubmit = useCallback(() => {
    if (!input.trim()) return;
    execute(input);
    setInput('');
  }, [input, execute]);

  if (!terminalOpen) return null;

  return (
    <div className={styles.overlay} onClick={() => setTerminalOpen(false)}>
      <div className={styles.console} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span>TERMINAL</span>
          <button className={styles.closeBtn} onClick={() => setTerminalOpen(false)}>✕</button>
        </div>
        <div className={styles.body} ref={scrollRef}>
          {lines.map((l, i) => (
            <div key={i} className={l.type === 'input' ? styles.inputLine : styles.outputLine}>
              {l.text}
            </div>
          ))}
        </div>
        <div className={styles.inputRow}>
          <span className={styles.prompt}>$</span>
          <input
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            autoFocus
          />
        </div>
      </div>
    </div>
  );
}
