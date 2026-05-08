import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import { t, type Lang } from '../systems/i18n';
import styles from './BarScenePage.module.css';

interface Position { x: number; y: number }

interface SceneObject {
  x: number; y: number; w: number; h: number;
  color: string; label: string;
  type: 'bar' | 'table' | 'stage' | 'door' | 'neon' | 'stool' | 'wall' | 'shelf';
  charId?: string;
  solid?: boolean;
}

const NEON_PALETTE = ['#ff0080', '#00f0ff', '#39ff14', '#bf00ff', '#ff6600', '#ccff00'];

const SCENE_OBJECTS: SceneObject[] = [
  // Walls
  { x: 0, y: 0, w: 800, h: 20, color: '#1a1a2e', label: '', type: 'wall', solid: true },
  { x: 0, y: 0, w: 20, h: 500, color: '#1a1a2e', label: '', type: 'wall', solid: true },
  { x: 780, y: 0, w: 20, h: 500, color: '#1a1a2e', label: '', type: 'wall', solid: true },
  { x: 0, y: 480, w: 50, h: 20, color: '#1a1a2e', label: '', type: 'wall', solid: true },
  { x: 100, y: 480, w: 700, h: 20, color: '#1a1a2e', label: '', type: 'wall', solid: true },

  // Bar counter
  { x: 200, y: 300, w: 400, h: 60, color: '#3a1a00', label: 'BAR', type: 'bar', solid: true },

  // Shelves behind bar
  { x: 220, y: 230, w: 360, h: 12, color: '#2a1a0a', label: '', type: 'shelf' },
  { x: 220, y: 260, w: 360, h: 12, color: '#2a1a0a', label: '', type: 'shelf' },

  // Tables with characters
  { x: 80, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-1', type: 'table', charId: 'fixer', solid: true },
  { x: 300, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-2', type: 'table', charId: 'netrunner', solid: true },
  { x: 520, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-3', type: 'table', charId: 'nomad', solid: true },

  // Stage
  { x: 650, y: 80, w: 120, h: 120, color: '#2a0a2a', label: 'STAGE', type: 'stage', solid: true },

  // Exit door
  { x: 10, y: 380, w: 40, h: 80, color: '#bf00ff33', label: 'EXIT', type: 'door' },

  // Neon signs
  { x: 200, y: 220, w: 100, h: 8, color: '#ff0080', label: 'NEON-1', type: 'neon' },
  { x: 400, y: 220, w: 100, h: 8, color: '#00f0ff', label: 'NEON-2', type: 'neon' },

  // Bar stools
  { x: 240, y: 370, w: 24, h: 24, color: '#444', label: 'STOOL', type: 'stool' },
  { x: 320, y: 370, w: 24, h: 24, color: '#444', label: 'STOOL', type: 'stool' },
  { x: 400, y: 370, w: 24, h: 24, color: '#444', label: 'STOOL', type: 'stool' },
  { x: 480, y: 370, w: 24, h: 24, color: '#444', label: 'STOOL', type: 'stool' },
];

const TABLE_CHARS: Record<string, { avatar: string; nameZh: string; nameEn: string }> = {
  fixer: { avatar: '🤖', nameZh: '银手', nameEn: 'Silver Hand' },
  netrunner: { avatar: '👩‍💻', nameZh: '幽兰', nameEn: 'Orchid' },
  nomad: { avatar: '🛵', nameZh: '灰尘', nameEn: 'Dust' },
};

const BOTTLES = [
  { x: 240, y: 215, color: '#00f0ff' },
  { x: 260, y: 212, color: '#ff0080' },
  { x: 280, y: 216, color: '#39ff14' },
  { x: 330, y: 213, color: '#bf00ff' },
  { x: 350, y: 216, color: '#ccff00' },
  { x: 400, y: 212, color: '#ff6600' },
  { x: 420, y: 216, color: '#00f0ff' },
  { x: 460, y: 213, color: '#ff0080' },
  { x: 500, y: 215, color: '#39ff14' },
  { x: 540, y: 212, color: '#bf00ff' },
];

// Particles
interface Particle { x: number; y: number; vy: number; life: number; maxLife: number }
function createParticle(): Particle {
  return {
    x: 50 + Math.random() * 700,
    y: 100 + Math.random() * 300,
    vy: -0.2 - Math.random() * 0.3,
    life: 0,
    maxLife: 100 + Math.random() * 200,
  };
}

function collides(px: number, py: number, playerW = 12, playerH = 28): boolean {
  for (const obj of SCENE_OBJECTS) {
    if (!obj.solid) continue;
    if (
      px + playerW / 2 > obj.x &&
      px - playerW / 2 < obj.x + obj.w &&
      py > obj.y - playerH &&
      py < obj.y + obj.h
    ) return true;
  }
  return false;
}

function checkProximity(p: Position) {
  for (const obj of SCENE_OBJECTS) {
    const dx = p.x - (obj.x + obj.w / 2);
    const dy = p.y - (obj.y + obj.h / 2);
    if (Math.abs(dx) < obj.w / 2 + 30 && Math.abs(dy) < obj.h / 2 + 30) return obj;
  }
  return null;
}

function getHint(obj: SceneObject | null, lang: Lang): string {
  if (!obj) return '';
  switch (obj.type) {
    case 'door': return t('bar.hintDoor', lang);
    case 'bar': return t('bar.hintBar', lang);
    case 'stage': return t('bar.hintStage', lang);
    case 'table': {
      const tc = TABLE_CHARS[obj.charId ?? ''];
      if (tc) return t('bar.hintTalk', lang, { name: tc[lang === 'zh' ? 'nameZh' : 'nameEn'] });
      return t('bar.hintOccupied', lang);
    }
    case 'neon': return t('bar.hintNeon', lang);
    case 'stool': return t('bar.hintStool', lang);
    default: return '';
  }
}

export default function BarScenePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const lang = useAppStore((s) => s.lang);
  const setBgmPlaying = useAppStore((s) => s.setBgmPlaying);
  const pushNotification = useAppStore((s) => s.pushNotification);
  const setHasSatDown = useAppStore((s) => s.setHasSatDown);
  const setHasSwitchedNeon = useAppStore((s) => s.setHasSwitchedNeon);

  const [interactHint, setInteractHint] = useState('');
  const [neonColors, setNeonColors] = useState(['#ff0080', '#00f0ff']);
  const [stageActive, setStageActive] = useState(false);
  const [seatMode, setSeatMode] = useState(false);

  const posRef = useRef<Position>({ x: 380, y: 450 });
  const neonRef = useRef(neonColors);
  const keysRef = useRef<Set<string>>(new Set());
  const walkFrameRef = useRef(0);
  const facingRef = useRef<'left' | 'right' | 'up' | 'down'>('down');
  const particlesRef = useRef<Particle[]>(Array.from({ length: 15 }, createParticle));
  const nearObjRef = useRef<SceneObject | null>(null);

  useEffect(() => { neonRef.current = neonColors; }, [neonColors]);

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = 800;
    canvas.height = 500;
    let running = true;
    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - lastTime) / 16.67, 3); // normalize to ~60fps
      lastTime = now;

      const p = posRef.current;
      const nc = neonRef.current;
      const keys = keysRef.current;
      const nearObj = nearObjRef.current;

      // Smooth continuous movement
      if (!seatMode) {
        const speed = 3 * dt;
        let dx = 0, dy = 0;
        if (keys.has('ArrowUp') || keys.has('w')) dy -= speed;
        if (keys.has('ArrowDown') || keys.has('s')) dy += speed;
        if (keys.has('ArrowLeft') || keys.has('a')) dx -= speed;
        if (keys.has('ArrowRight') || keys.has('d')) dx += speed;

        if (dx || dy) {
          const nx = Math.max(30, Math.min(770, p.x + dx));
          const ny = Math.max(40, Math.min(470, p.y + dy));

          // Check collision on each axis independently
          if (!collides(nx, p.y)) p.x = nx;
          if (!collides(p.x, ny)) p.y = ny;

          posRef.current = { ...p };
          walkFrameRef.current += dt * 0.3;
          if (dx < 0) facingRef.current = 'left';
          else if (dx > 0) facingRef.current = 'right';
          else if (dy < 0) facingRef.current = 'up';
          else facingRef.current = 'down';
        }
      }

      // Update proximity hint
      const proxied = checkProximity(p);
      if (proxied !== nearObj) {
        nearObjRef.current = proxied;
        setInteractHint(getHint(proxied, lang));
      }

      // Update particles
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        particles[i].y += particles[i].vy * dt;
        particles[i].life += dt;
        if (particles[i].life > particles[i].maxLife) {
          particles[i] = createParticle();
        }
      }

      // === RENDER ===
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, 800, 500);

      // Floor
      ctx.fillStyle = '#0d0d14';
      ctx.fillRect(20, 20, 760, 460);

      // Grid pattern
      ctx.strokeStyle = '#00f0ff08';
      ctx.lineWidth = 1;
      for (let x = 20; x < 780; x += 40) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 480); ctx.stroke(); }
      for (let y = 20; y < 480; y += 40) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(780, y); ctx.stroke(); }

      // Draw walls
      for (const obj of SCENE_OBJECTS) {
        if (obj.type === 'wall') {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.fillStyle = '#2a2a3e';
          ctx.fillRect(obj.x, obj.y, obj.w, 3);
        }
      }

      // Draw shelves + bottles
      for (const obj of SCENE_OBJECTS) {
        if (obj.type === 'shelf') {
          ctx.fillStyle = obj.color;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.fillStyle = '#3a2a1a';
          ctx.fillRect(obj.x, obj.y, obj.w, 2);
        }
      }
      for (const b of BOTTLES) {
        ctx.fillStyle = b.color + '88';
        ctx.fillRect(b.x, b.y, 8, 14);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x + 2, b.y - 3, 4, 4);
      }

      // Draw scene objects
      for (const obj of SCENE_OBJECTS) {
        if (obj.type === 'wall' || obj.type === 'shelf') continue;

        let objColor = obj.color;
        if (obj.type === 'neon') {
          const idx = obj.label === 'NEON-1' ? 0 : 1;
          objColor = nc[idx] ?? obj.color;
        }

        // Proximity glow
        const isNear = nearObj === obj;

        if (obj.type === 'neon') {
          ctx.shadowColor = objColor;
          ctx.shadowBlur = 20 + (isNear ? 10 : 0);
          ctx.fillStyle = objColor;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = objColor;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        }

        if (isNear && obj.type !== 'neon') {
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = 15;
          ctx.strokeStyle = '#00f0ff44';
          ctx.lineWidth = 2;
          ctx.strokeRect(obj.x - 2, obj.y - 2, obj.w + 4, obj.h + 4);
          ctx.shadowBlur = 0;
        }

        // Stage active
        if (obj.type === 'stage') {
          ctx.fillStyle = '#1a0a1a';
          ctx.fillRect(obj.x + 4, obj.y + 4, obj.w - 8, obj.h - 8);
          if (stageActive) {
            ctx.shadowColor = '#bf00ff';
            ctx.shadowBlur = 30;
            ctx.strokeStyle = '#bf00ff88';
            ctx.lineWidth = 2;
            ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#bf00ff';
            ctx.font = '18px serif';
            const t = Date.now();
            ctx.fillText('♪', obj.x + 20 + (t / 200 % 80), obj.y + 40 + Math.sin(t / 400) * 5);
            ctx.fillText('♫', obj.x + obj.w - 40 - (t / 300 % 40), obj.y + 80 + Math.cos(t / 500) * 4);
          }
          ctx.fillStyle = '#bf00ff44';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(obj.label, obj.x + obj.w / 2, obj.y + obj.h / 2 + 4);
        }

        // Table characters
        if (obj.type === 'table') {
          ctx.fillStyle = '#22223a';
          ctx.fillRect(obj.x + 8, obj.y + 8, obj.w - 16, obj.h - 16);
          const tc = TABLE_CHARS[obj.charId ?? ''];
          if (tc) {
            ctx.font = '22px serif';
            ctx.textAlign = 'center';
            const bob = Math.sin(Date.now() / 800 + obj.x) * 2;
            ctx.fillText(tc.avatar, obj.x + obj.w / 2, obj.y + obj.h / 2 + 8 + bob);
          }
        }

        // Bar stools
        if (obj.type === 'stool') {
          ctx.fillStyle = '#555';
          ctx.beginPath();
          ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#333';
          ctx.beginPath();
          ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Labels (skip table, stool, wall, shelf)
        if (obj.type === 'bar' || obj.type === 'door') {
          ctx.fillStyle = '#00f0ff66';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(obj.label, obj.x + obj.w / 2, obj.y + obj.h / 2 + 4);
        }
      }

      // Bartender (老K) behind bar
      const bk = { x: 400, y: 275 };
      ctx.font = '20px serif';
      ctx.textAlign = 'center';
      ctx.fillText('🧑‍🍳', bk.x, bk.y + Math.sin(Date.now() / 1000) * 2);
      ctx.fillStyle = '#bf00ff44';
      ctx.font = '8px monospace';
      ctx.fillText(t('bar.bartender', lang), bk.x, bk.y + 18);

      // Smoke particles
      for (const pt of particles) {
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife) * 0.15;
        ctx.fillStyle = `rgba(100, 100, 120, ${alpha})`;
        const size = 2 + (pt.life / pt.maxLife) * 6;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player (not in seat mode)
      if (!seatMode) {
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        const frame = Math.floor(walkFrameRef.current) % 4;
        const isWalking = keys.size > 0;
        const legOffset = isWalking ? (frame < 2 ? 1 : -1) : 0;

        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(px - 6, py - 16, 12, 16);
        ctx.fillStyle = '#ffcc88';
        ctx.fillRect(px - 4, py - 22, 8, 6);
        ctx.fillStyle = '#ff0080';
        if (facingRef.current !== 'up') {
          ctx.fillRect(px - 3, py - 20, 2, 2);
          ctx.fillRect(px + 1, py - 20, 2, 2);
        }
        ctx.fillStyle = '#1a1a3e';
        ctx.fillRect(px - 5, py, 4, 6 + legOffset);
        ctx.fillRect(px + 1, py, 4, 6 - legOffset);
        // Glow
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.fillStyle = 'transparent';
        ctx.fillRect(px, py, 0, 0);
        ctx.shadowBlur = 0;
      }

      // Mini-map
      const mm = { x: 700, y: 430, w: 90, h: 56 };
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(mm.x, mm.y, mm.w, mm.h);
      ctx.strokeStyle = '#00f0ff33';
      ctx.lineWidth = 1;
      ctx.strokeRect(mm.x, mm.y, mm.w, mm.h);
      const sx = mm.x + (p.x / 800) * mm.w;
      const sy = mm.y + (p.y / 500) * mm.h;
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      // Mini objects
      for (const obj of SCENE_OBJECTS) {
        if (obj.type === 'wall' || obj.type === 'shelf') continue;
        const ox = mm.x + ((obj.x + obj.w / 2) / 800) * mm.w;
        const oy = mm.y + ((obj.y + obj.h / 2) / 500) * mm.h;
        ctx.fillStyle = obj.type === 'table' ? '#bf00ff44' : '#00f0ff22';
        ctx.fillRect(ox - 1, oy - 1, 2, 2);
      }

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    // Pause rendering when tab is not visible
    const onVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
      } else {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [stageActive, seatMode, lang]);

  const interact = useCallback(() => {
    const obj = nearObjRef.current;
    if (!obj) return;
    switch (obj.type) {
      case 'bar': navigate('/drinks'); break;
      case 'door': navigate('/'); break;
      case 'stage':
        setStageActive((v) => {
          const n = !v;
          setBgmPlaying(n);
          pushNotification({
            textZh: n ? '🎵 音乐响起...' : '🔇 音乐停止',
            textEn: n ? '🎵 Music starts playing...' : '🔇 Music stopped',
            category: 'system',
          });
          return n;
        });
        break;
      case 'table':
        if (obj.charId) navigate(`/characters?char=${obj.charId}`);
        break;
      case 'stool':
        setSeatMode(true);
        setHasSatDown();
        break;
      case 'neon':
        setNeonColors((prev) => {
          const next = [...prev];
          const i = obj.label === 'NEON-1' ? 0 : 1;
          const ci = NEON_PALETTE.indexOf(next[i]);
          const newColor = NEON_PALETTE[(ci + 1) % NEON_PALETTE.length];
          next[i] = newColor;
          setHasSwitchedNeon();
          pushNotification({
            textZh: `💡 霓虹灯已切换`,
            textEn: `💡 Neon light switched`,
            category: 'system',
          });
          return next;
        });
        break;
    }
  }, [navigate, setBgmPlaying, pushNotification, setHasSatDown, setHasSwitchedNeon]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (e.key === 'e' || e.key === 'E') {
        if (seatMode) { setSeatMode(false); return; }
        interact();
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.key); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); };
  }, [interact, seatMode]);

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
            ♪ {t('bar.nowPlaying', lang)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Seat mode overlay */}
      <AnimatePresence>
        {seatMode && (
          <motion.div
            className={styles.seatOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className={styles.seatText}>
              {t('bar.seatText', lang)}
            </div>
            <div className={styles.seatActions}>
              <button className={styles.seatBtn} onClick={() => navigate('/drinks')}>
                {t('bar.seatDrinks', lang)}
              </button>
              <button className={styles.seatBtn} onClick={() => navigate('/characters?char=bartender')}>
                {t('bar.seatTalk', lang)}
              </button>
              <button className={styles.seatBtn} onClick={() => setSeatMode(false)}>
                {t('bar.seatStand', lang)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={styles.hud}>
        <div className={styles.hint}>{interactHint}</div>
        <div className={styles.controls}>
          {t('bar.controls', lang)}
        </div>
      </div>

      <div className={styles.touchControls} aria-label="Touch controls">
        <div className={styles.dpad}>
          <button className={styles.dpadBtn} aria-label="Move up" onTouchStart={() => keysRef.current.add('ArrowUp')} onTouchEnd={() => keysRef.current.delete('ArrowUp')}>▲</button>
          <div className={styles.dpadRow}>
            <button className={styles.dpadBtn} aria-label="Move left" onTouchStart={() => keysRef.current.add('ArrowLeft')} onTouchEnd={() => keysRef.current.delete('ArrowLeft')}>◀</button>
            <button className={styles.dpadBtn} aria-label="Move right" onTouchStart={() => keysRef.current.add('ArrowRight')} onTouchEnd={() => keysRef.current.delete('ArrowRight')}>▶</button>
          </div>
          <button className={styles.dpadBtn} aria-label="Move down" onTouchStart={() => keysRef.current.add('ArrowDown')} onTouchEnd={() => keysRef.current.delete('ArrowDown')}>▼</button>
        </div>
        <button className={styles.actionBtn} aria-label="Interact" onTouchStart={interact} onClick={interact}>E</button>
      </div>

      <Scanlines />
    </div>
  );
}
