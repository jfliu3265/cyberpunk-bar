import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Scanlines from '../components/Scanlines';
import styles from './BarScenePage.module.css';

interface Position {
  x: number;
  y: number;
}

interface SceneObject {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  label: string;
  type: 'bar' | 'table' | 'stage' | 'door' | 'neon';
}

const SCENE_OBJECTS: SceneObject[] = [
  { x: 200, y: 300, w: 400, h: 60, color: '#3a1a00', label: 'BAR', type: 'bar' },
  { x: 100, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-1', type: 'table' },
  { x: 300, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-2', type: 'table' },
  { x: 500, y: 150, w: 80, h: 80, color: '#1a1a2e', label: 'TABLE-3', type: 'table' },
  { x: 650, y: 200, w: 120, h: 100, color: '#2a0a2a', label: 'STAGE', type: 'stage' },
  { x: 10, y: 300, w: 40, h: 60, color: '#bf00ff33', label: 'EXIT', type: 'door' },
  { x: 200, y: 280, w: 100, h: 10, color: '#ff0080', label: 'NEON-1', type: 'neon' },
  { x: 400, y: 280, w: 100, h: 10, color: '#00f0ff', label: 'NEON-2', type: 'neon' },
];

function checkProximity(p: Position) {
  for (const obj of SCENE_OBJECTS) {
    const dx = p.x - (obj.x + obj.w / 2);
    const dy = p.y - (obj.y + obj.h / 2);
    if (Math.abs(dx) < obj.w / 2 + 30 && Math.abs(dy) < obj.h / 2 + 30) {
      return obj;
    }
  }
  return null;
}

function getHint(obj: SceneObject | null): string {
  if (!obj) return '';
  switch (obj.type) {
    case 'door': return 'EXIT →';
    case 'bar': return '[E] DRINKS MENU';
    case 'stage': return '♪ MUSIC STAGE';
    case 'table': return 'OCCUPIED';
    case 'neon': return '✧ NEON SIGN';
  }
}

export default function BarScenePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 380, y: 450 });
  const [interactHint, setInteractHint] = useState('');
  const navigate = useNavigate();
  const posRef = useRef(playerPos);

  useEffect(() => {
    posRef.current = playerPos;
  }, [playerPos]);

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

      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, 800, 500);

      ctx.strokeStyle = '#00f0ff11';
      ctx.lineWidth = 1;
      for (let x = 0; x < 800; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 500);
        ctx.stroke();
      }
      for (let y = 0; y < 500; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
      }

      for (const obj of SCENE_OBJECTS) {
        ctx.fillStyle = obj.color;
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);

        if (obj.type === 'neon') {
          ctx.shadowColor = obj.color;
          ctx.shadowBlur = 15;
          ctx.fillStyle = obj.color;
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
          ctx.shadowBlur = 0;
        }

        ctx.fillStyle = obj.type === 'neon' ? '#000' : '#00f0ff66';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(obj.label, obj.x + obj.w / 2, obj.y + obj.h / 2 + 4);
      }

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
  }, []);

  const movePlayer = useCallback((dx: number, dy: number) => {
    const p = {
      x: Math.max(20, Math.min(780, posRef.current.x + dx)),
      y: Math.max(50, Math.min(480, posRef.current.y + dy)),
    };
    setPlayerPos(p);
    posRef.current = p;
    setInteractHint(getHint(checkProximity(p)));
  }, []);

  const interact = useCallback(() => {
    const obj = checkProximity(posRef.current);
    if (!obj) return;
    if (obj.type === 'bar') navigate('/drinks');
    if (obj.type === 'door') navigate('/');
  }, [navigate]);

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
      <div className={styles.hud}>
        <div className={styles.hint}>{interactHint}</div>
        <div className={styles.controls}>WASD / 方向键 移动 · E 互动</div>
      </div>

      {/* Mobile touch controls */}
      <div className={styles.touchControls}>
        <div className={styles.dpad}>
          <button className={styles.dpadBtn} data-dir="up" onTouchStart={() => movePlayer(0, -5)} onMouseDown={() => movePlayer(0, -5)}>▲</button>
          <div className={styles.dpadRow}>
            <button className={styles.dpadBtn} data-dir="left" onTouchStart={() => movePlayer(-5, 0)} onMouseDown={() => movePlayer(-5, 0)}>◀</button>
            <button className={styles.dpadBtn} data-dir="right" onTouchStart={() => movePlayer(5, 0)} onMouseDown={() => movePlayer(5, 0)}>▶</button>
          </div>
          <button className={styles.dpadBtn} data-dir="down" onTouchStart={() => movePlayer(0, 5)} onMouseDown={() => movePlayer(0, 5)}>▼</button>
        </div>
        <button className={styles.actionBtn} onTouchStart={interact} onClick={interact}>E</button>
      </div>

      <Scanlines />
    </div>
  );
}
