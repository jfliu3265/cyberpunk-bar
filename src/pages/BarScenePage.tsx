import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

    const draw = () => {
      const p = posRef.current;

      // Background
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, 800, 500);

      // Floor grid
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

      // Scene objects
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

      // Player (pixel character)
      const px = Math.round(p.x);
      const py = Math.round(p.y);

      // Body
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(px - 6, py - 16, 12, 16);
      // Head
      ctx.fillStyle = '#ffcc88';
      ctx.fillRect(px - 4, py - 22, 8, 6);
      // Eyes (pixel)
      ctx.fillStyle = '#ff0080';
      ctx.fillRect(px - 3, py - 20, 2, 2);
      ctx.fillRect(px + 1, py - 20, 2, 2);
      // Legs
      ctx.fillStyle = '#1a1a3e';
      ctx.fillRect(px - 5, py, 4, 6);
      ctx.fillRect(px + 1, py, 4, 6);
      // Glow
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = 'transparent';
      ctx.fillRect(px, py, 0, 0);
      ctx.shadowBlur = 0;

      requestAnimationFrame(draw);
    };

    const animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, []);

  useEffect(() => {
    const speed = 5;
    const keys = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      keys.add(e.key);
      const p = { ...posRef.current };
      let moved = false;

      if (e.key === 'ArrowUp' || e.key === 'w') { p.y = Math.max(50, p.y - speed); moved = true; }
      if (e.key === 'ArrowDown' || e.key === 's') { p.y = Math.min(480, p.y + speed); moved = true; }
      if (e.key === 'ArrowLeft' || e.key === 'a') { p.x = Math.max(20, p.x - speed); moved = true; }
      if (e.key === 'ArrowRight' || e.key === 'd') { p.x = Math.min(780, p.x + speed); moved = true; }

      if (moved) {
        setPlayerPos(p);
        posRef.current = p;

        // Check proximity
        let hint = '';
        for (const obj of SCENE_OBJECTS) {
          const dx = p.x - (obj.x + obj.w / 2);
          const dy = p.y - (obj.y + obj.h / 2);
          if (Math.abs(dx) < obj.w / 2 + 30 && Math.abs(dy) < obj.h / 2 + 30) {
            if (obj.type === 'door') hint = 'EXIT →';
            else if (obj.type === 'bar') hint = '[E] DRINKS MENU';
            else if (obj.type === 'stage') hint = '♪ MUSIC STAGE';
            else if (obj.type === 'table') hint = 'OCCUPIED';
            else if (obj.type === 'neon') hint = '✧ NEON SIGN';
          }
        }
        setInteractHint(hint);
      }

      if (e.key === 'e' || e.key === 'E') {
        const p2 = posRef.current;
        for (const obj of SCENE_OBJECTS) {
          const dx = p2.x - (obj.x + obj.w / 2);
          const dy = p2.y - (obj.y + obj.h / 2);
          if (Math.abs(dx) < obj.w / 2 + 30 && Math.abs(dy) < obj.h / 2 + 30) {
            if (obj.type === 'bar') navigate('/drinks');
            if (obj.type === 'door') navigate('/');
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [navigate]);

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.hud}>
        <div className={styles.hint}>{interactHint}</div>
        <div className={styles.controls}>WASD / 方向键 移动 · E 互动</div>
      </div>
      <div className={styles.scanlines} />
    </div>
  );
}
