import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { getTimeOfDay } from '../data/characters';
import styles from './Atmosphere.module.css';

const RANDOM_EVENTS = {
  zh: [
    '灯光突然闪烁了一下...',
    '有人推门走了进来...',
    '远处传来玻璃碎裂的声音...',
    '吧台上的霓虹灯闪了两下...',
    '背景音乐突然变了一首...',
    '角落里有人在低声交谈...',
  ],
  en: [
    'The lights flicker briefly...',
    'Someone pushes the door open...',
    'Glass shattering in the distance...',
    'The neon sign blinks twice...',
    'The background music changes...',
    'Whispers from the corner...',
  ],
};

export default function Atmosphere() {
  const lang = useAppStore((s) => s.lang);
  const pushNotification = useAppStore((s) => s.pushNotification);
  const [event, setEvent] = useState<string | null>(null);
  const timeOfDay = getTimeOfDay();

  const triggerEvent = useCallback(() => {
    const events = RANDOM_EVENTS[lang === 'zh' ? 'zh' : 'en'];
    const idx = Math.floor(Math.random() * events.length);
    const text = events[idx];
    setEvent(text);
    pushNotification({
      textZh: RANDOM_EVENTS.zh[idx],
      textEn: RANDOM_EVENTS.en[idx],
      category: 'atmosphere',
    });
    setTimeout(() => setEvent(null), 3000);
  }, [lang, pushNotification]);

  useEffect(() => {
    const interval = setInterval(triggerEvent, 15000 + Math.random() * 30000);
    return () => clearInterval(interval);
  }, [triggerEvent]);

  // Time-of-day ambient overlay
  const ambientColor = {
    morning: '#ccff0011',
    afternoon: '#ff660008',
    evening: '#bf00ff11',
    latenight: '#00f0ff08',
  }[timeOfDay];

  return (
    <>
      <div className={styles.ambientOverlay} style={{ background: ambientColor }} />
      <AnimatePresence>
        {event && (
          <motion.div
            className={styles.eventFlash}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
