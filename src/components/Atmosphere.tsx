import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { getTimeOfDay } from '../data/characters';
import styles from './Atmosphere.module.css';

interface AtmosEvent {
  textZh: string;
  textEn: string;
  effect: 'flicker' | 'drone' | 'pulse' | 'static' | 'glow' | 'rain';
}

const EVENTS: AtmosEvent[] = [
  { textZh: '灯光突然闪烁了一下...', textEn: 'The lights flicker briefly...', effect: 'flicker' },
  { textZh: '有人推门走了进来...', textEn: 'Someone pushes the door open...', effect: 'drone' },
  { textZh: '远处传来玻璃碎裂的声音...', textEn: 'Glass shattering in the distance...', effect: 'static' },
  { textZh: '吧台上的霓虹灯闪了两下...', textEn: 'The neon sign blinks twice...', effect: 'flicker' },
  { textZh: '背景音乐突然变了一首...', textEn: 'The background music changes...', effect: 'pulse' },
  { textZh: '角落里有人在低声交谈...', textEn: 'Whispers from the corner...', effect: 'drone' },
  { textZh: '窗外闪过一道霓虹光...', textEn: 'A neon flash outside the window...', effect: 'glow' },
  { textZh: '吧台冰块碰撞的声音...', textEn: 'Ice clinking at the bar...', effect: 'static' },
  { textZh: '远处警笛声渐行渐远...', textEn: 'Sirens fading in the distance...', effect: 'drone' },
  { textZh: '空调吹出一阵凉风...', textEn: 'A cold breeze from the vents...', effect: 'pulse' },
  { textZh: '全息投影闪了一下...', textEn: 'The hologram flickers...', effect: 'flicker' },
  { textZh: '雨声变大了...', textEn: 'The rain gets heavier...', effect: 'rain' },
  { textZh: '门口传来脚步声...', textEn: 'Footsteps at the entrance...', effect: 'drone' },
  { textZh: '电风扇嗡嗡作响...', textEn: 'The fan hums steadily...', effect: 'pulse' },
];

const TIME_CONFIG = {
  morning: {
    color: '#ccff0011',
    vignette: '#ccff0022',
    particleColor: '#ccff00',
    intensity: 0.3,
    label: { zh: '🌅 清晨', en: '🌅 Morning' },
  },
  afternoon: {
    color: '#ff660008',
    vignette: '#ff660015',
    particleColor: '#ff6600',
    intensity: 0.4,
    label: { zh: '☀️ 下午', en: '☀️ Afternoon' },
  },
  evening: {
    color: '#bf00ff11',
    vignette: '#bf00ff22',
    particleColor: '#bf00ff',
    intensity: 0.6,
    label: { zh: '🌆 傍晚', en: '🌆 Evening' },
  },
  latenight: {
    color: '#00f0ff08',
    vignette: '#00f0ff18',
    particleColor: '#00f0ff',
    intensity: 0.8,
    label: { zh: '🌃 深夜', en: '🌃 Late Night' },
  },
};

export default function Atmosphere() {
  const pushNotification = useAppStore((s) => s.pushNotification);
  const [, setActiveEvent] = useState<AtmosEvent | null>(null);
  const [effectType, setEffectType] = useState<string>('none');
  const timeOfDay = getTimeOfDay();

  const config = TIME_CONFIG[timeOfDay];

  // Ambient dust particles
  const particles = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => ({
      key: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 2,
      duration: 15 + Math.random() * 25,
      delay: Math.random() * 10,
      opacity: 0.1 + Math.random() * 0.3,
    })), []);

  const triggerEvent = useCallback(() => {
    const idx = Math.floor(Math.random() * EVENTS.length);
    const ev = EVENTS[idx];
    setActiveEvent(ev);
    setEffectType(ev.effect);
    pushNotification({
      textZh: ev.textZh,
      textEn: ev.textEn,
      category: 'atmosphere',
    });
    setTimeout(() => {
      setActiveEvent(null);
      setEffectType('none');
    }, 3000);
  }, [pushNotification]);

  useEffect(() => {
    const ms = 15000 + Math.random() * 30000;
    const interval = setInterval(triggerEvent, ms);
    return () => clearInterval(interval);
  }, [triggerEvent]);

  return (
    <>
      {/* Base ambient color overlay */}
      <div className={styles.ambientOverlay} style={{ background: config.color }} />

      {/* Dynamic vignette */}
      <div
        className={styles.vignette}
        style={{
          background: `radial-gradient(ellipse at center, transparent 50%, ${config.vignette} 100%)`,
        }}
      />

      {/* Ambient dust particles */}
      <div className={styles.particleLayer}>
        {particles.map((p) => (
          <div
            key={p.key}
            className={styles.particle}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              background: config.particleColor,
              opacity: p.opacity * config.intensity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Effect overlays */}
      <AnimatePresence>
        {effectType === 'flicker' && (
          <motion.div
            className={styles.flickerEffect}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.15, 0, 0.1, 0, 0.05, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        )}
        {effectType === 'static' && (
          <motion.div
            className={styles.staticEffect}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.08, 0.04, 0.08, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          />
        )}
        {effectType === 'pulse' && (
          <motion.div
            className={styles.pulseEffect}
            style={{ background: config.particleColor }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.06, 0.1, 0.06, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
          />
        )}
        {effectType === 'glow' && (
          <motion.div
            className={styles.glowEffect}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.2, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
          />
        )}
        {effectType === 'rain' && (
          <motion.div
            className={styles.rainEffect}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        )}
        {effectType === 'drone' && (
          <motion.div
            className={styles.droneEffect}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 0.08, scale: 1.02 }}
            exit={{ opacity: 0, scale: 1 }}
            transition={{ duration: 2 }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
