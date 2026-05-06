import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import styles from './BarScenePage.module.css';

interface Position { x: number; y: number }

interface SceneObject {
  x: number; y: number; w: number; h: number;
  color: string; label: string;
  type: 'bar' | 'table' | 'stage' | 'door' | 'neon';
  charId?: string;
}

const NEON_PALETTE = ['#ff0080', '#00f0ff', '#39ff14', '#bf00ff', '#ff6600', '#ccff00'];

const SCENE_OBJECTS: SceneObject[] = [
  { x: 200, y: 300, w: 400, h: 60, color: '#3a1a00', label: 'BAR', type: 'bar' },
  { x: 100, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-1', type: 'table', charId: 'fixer' },
  { x: 300, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-2', type: 'table', charId: 'netrunner' },
  { x: 500, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-3', type: 'table', charId: 'nomad' },
  { x: 650, y: 200, w: 120, h: 100, color: '#2a0a2a', label: 'STAGE', type: 'stage' },
  { x: 10, y: 300, w: 40, h: 60, color: '#bf00ff33', label: 'EXIT', type: 'door' },
  { x: 200, y: 280, w: 100, h: 10, color: '#ff0080', label: 'NEON-1', type: 'neon' },
  { x: 400, y: 280, w: 100, h: 10, color: '#00f0ff', label: 'NEON-2', type: 'neon' },
];

const TABLE_CHARS: Record<string, { avatar: string; nameZh: string; nameEn: string }> = {
  fixer: { avatar: '🤖', nameZh: '银手', nameEn: 'Silver Hand' },
  netrunner: { avatar: '👩‍💻', nameZh: '幽兰', nameEn: 'Orchid' },
  nomad: { avatar: '🛵', nameZh: '灰尘', nameEn: 'Dust' },
};

function checkProximity(p: Position) {
  for (const obj of SCENE_OBJECTS) {
    const dx = p.x - (obj.x + obj.w / 2);
    const dy = p.y - (obj.y + obj.h / 2);
    if (Math.abs(dx) < obj.w / 2 + 30 && Math.abs(dy) < obj.h / 2 + 30) return obj;
  }
  return null;
}

function getHint(obj: SceneObject | null, lang: string): string {
  if (!obj) return '';
  switch (obj.type) {
    case 'door': return 'EXIT →';
    case 'bar': return lang === 'zh' ? '[E] 吧台 · 酒单' : '[E] BAR · DRINKS';
    case 'stage': return lang === 'zh' ? '[E] ♪ 音乐舞台' : '[E] ♪ MUSIC STAGE';
    case 'table': {
      const tc = TABLE_CHARS[obj.charId ?? ''];
      if (tc) return lang === 'zh' ? `[E] 与${tc.nameZh}对话` : `[E] Talk to ${tc.nameEn}`;
      return lang === 'zh' ? '已占用' : 'OCCUPIED';
    }
    case 'neon': return lang === 'zh' ? '[E] 切换霓虹灯' : '[E] SWITCH NEON';
  }
}

export default function BarScenePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const lang = useAppStore((s) => s.lang);
  const setBgmPlaying = useAppStore((s) => s.setBgmPlaying);

  const [playerPos, setPlayerPos] = useState<Position>({ x: 380, y: 450 });
  const [interactHint, setInteractHint] = useState('');
  const [neonColors, setNeonColors] = useState(['#ff0080', '#00f0ff']);
  const [stageActive, setStageActive] = useState(false);
  const posRef = useRef(playerPos);
  const neonRef = useRef(neonColors);

  useEffect(() => { posRef.current = playerPos; }, [playerPos]);
  useEffect(() => { neonRef.current = neonColors; }, [neonColors]);

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 800;
    canvas.height = 500;
    let running = true;

    const draw = () => {
      if (!running) return;
      const p = posRef.current;
      const nc = neonRef.current;

      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, 800, 500);

      ctx.strokeStyle = '#00f0ff11';
      ctx.lineWidth = 1;
      for (let x = 0; x < 800; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 500); ctx.stroke(); }
      for (let y = 0; y < 500; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(800, y); ctx.stroke(); }

      for (const obj of SCENE_OBJECTS) {
        let objColor = obj.color;
        if (obj.type === 'neon') {
          const idx = obj.label === 'NEON-1' ? 0 : 1;
          objColor = nc[idx] ?? obj.color;
        }

        ctx.fillStyle = objColor;
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);

        if (obj.type === 'neon') {
          ctx.shadowColor = objColor;
          ctx.shadowBlur = 15;
          ctx.fillStyle = objColor;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.shadowBlur = 0;
        }

        if (obj.type === 'stage' && stageActive) {
          ctx.shadowColor = '#bf00ff';
          ctx.shadowBlur = 25;
          ctx.strokeStyle = '#bf00ff';
          ctx.lineWidth = 2;
          ctx.strokeRect(obj.x - 2, obj.y - 2, obj.w + 4, obj.h + 4);
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#bf00ff';
          ctx.font = '16px serif';
          const nx = obj.x + 20 + (Date.now() / 200 % 80);
          ctx.fillText('♪', nx, obj.y + 30);
          ctx.fillText('♫', obj.x + obj.w - 30 - (Date.now() / 300 % 40), obj.y + 60);
        }

        if (obj.type === 'table') {
          const tc = TABLE_CHARS[obj.charId ?? ''];
          if (tc) {
            ctx.font = '24px serif';
            ctx.textAlign = 'center';
            ctx.fillText(tc.avatar, obj.x + obj.w / 2, obj.y + obj.h / 2 + 8);
          }
        }

        ctx.fillStyle = obj.type === 'neon' ? '#000' : '#00f0ff66';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        if (obj.type !== 'table') ctx.fillText(obj.label, obj.x + obj.w / 2, obj.y + obj.h / 2 + 4);
      }

      // Player
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(px - 6, py - 16, 12, 16);
      ctx.fillStyle = '#ffcc88';
      ctx.fillRect(px - 4, py - 22, 8, 6);
      ctx.fillStyle = '#ff0080';
      ctx.fillRect(px - 3, py - 20, 2, 2);
      ctx.fillRect(px + 1, py - 20, 2, 2);
      ctx.fillStyle = '#1a1a3e';
      ctx.fillRect(px - 5, py, 4, 6);
      ctx.fillRect(px + 1, py, 4, 6);
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = 'transparent';
      ctx.fillRect(px, py, 0, 0);
      ctx.shadowBlur = 0;

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    return () => { running = false; };
  }, [stageActive]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    const p = {
      x: Math.max(20, Math.min(780, posRef.current.x + dx)),
      y: Math.max(50, Math.min(480, posRef.current.y + dy)),
    };
    setPlayerPos(p);
    posRef.current = p;
    setInteractHint(getHint(checkProximity(p), lang));
  }, [lang]);

  const interact = useCallback(() => {
    const obj = checkProximity(posRef.current);
    if (!obj) return;
    switch (obj.type) {
      case 'bar': navigate('/drinks'); break;
      case 'door': navigate('/'); break;
      case 'stage':
        setStageActive((v) => {
          const next = !v;
          setBgmPlaying(next);
          return next;
        });
        break;
      case 'table':
        if (obj.charId) navigate(`/characters?char=${obj.charId}`);
        break;
      case 'neon':
        setNeonColors((prev) => {
          const next = [...prev];
          const i = obj.label === 'NEON-1' ? 0 : 1;
          const ci = NEON_PALETTE.indexOf(next[i]);
          next[i] = NEON_PALETTE[(ci + 1) % NEON_PALETTE.length];
          return next;
        });
        break;
    }
  }, [navigate, setBgmPlaying]);

  useEffect(() => {
    const speed = 5;
    const onKeyDown = (e: KeyboardEvent) => {
      let dx = 0, dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'w') dy = -speed;
      else if (e.key === 'ArrowDown' || e.key === 's') dy = speed;
      else if (e.key === 'ArrowLeft' || e.key === 'a') dx = -speed;
      else if (e.key === 'ArrowRight' || e.key === 'd') dx = speed;
      else if (e.key === 'e' || e.key === 'E') { interact(); return; }
      else return;
      if (dx || dy) movePlayer(dx, dy);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movePlayer, interact]);

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />

      <AnimatePresence>
        {stageActive && (
          <motion.div
            className={styles.stageIndicator}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            ♪ {lang === 'zh' ? '正在播放...' : 'Now Playing...'}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={styles.hud}>
        <div className={styles.hint}>{interactHint}</div>
        <div className={styles.controls}>
          {lang === 'zh' ? 'WASD/方向键 移动 · E 互动' : 'WASD/Arrows to move · E to interact'}
        </div>
      </div>

      <div className={styles.touchControls}>
        <div className={styles.dpad}>
          <button className={styles.dpadBtn} onTouchStart={() => movePlayer(0, -5)} onMouseDown={() => movePlayer(0, -5)}>▲</button>
          <div className={styles.dpadRow}>
            <button className={styles.dpadBtn} onTouchStart={() => movePlayer(-5, 0)} onMouseDown={() => movePlayer(-5, 0)}>◀</button>
            <button className={styles.dpadBtn} onTouchStart={() => movePlayer(5, 0)} onMouseDown={() => movePlayer(5, 0)}>▶</button>
          </div>
          <button className={styles.dpadBtn} onTouchStart={() => movePlayer(0, 5)} onMouseDown={() => movePlayer(0, 5)}>▼</button>
        </div>
        <button className={styles.actionBtn} onTouchStart={interact} onClick={interact}>E</button>
      </div>

      <Scanlines />
    </div>
  );
}
