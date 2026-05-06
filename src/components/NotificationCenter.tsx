import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore, type NotificationCategory } from '../store/useAppStore';
import styles from './NotificationCenter.module.css';

const CATEGORY_CONFIG: Record<NotificationCategory, { icon: string; color: string; borderColor: string }> = {
  achievement: { icon: '🏆', color: '#ccff00', borderColor: '#ccff0066' },
  atmosphere: { icon: '🌧️', color: '#00f0ff', borderColor: '#00f0ff44' },
  purchase: { icon: '💳', color: '#ff6600', borderColor: '#ff660044' },
  system: { icon: '⚡', color: '#bf00ff', borderColor: '#bf00ff44' },
};

function Toast({ n, onDismiss }: { n: ReturnType<typeof useAppStore.getState>['notifications'][0]; onDismiss: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const [progress, setProgress] = useState(100);
  const config = CATEGORY_CONFIG[n.category] ?? CATEGORY_CONFIG.system;

  useEffect(() => {
    const start = Date.now();
    const duration = 5000;
    const frame = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining > 0) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, []);

  return (
    <motion.div
      className={styles.toast}
      style={{ borderColor: config.borderColor }}
      initial={{ opacity: 0, x: 120, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 120, scale: 0.8, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      onClick={onDismiss}
    >
      <div className={styles.toastHeader}>
        <span className={styles.toastIcon}>{config.icon}</span>
        <span className={styles.toastCategory} style={{ color: config.color }}>
          {n.category.toUpperCase()}
        </span>
        <button className={styles.closeBtn} onClick={(e) => { e.stopPropagation(); onDismiss(); }}>✕</button>
      </div>
      <div className={styles.toastBody}>
        {lang === 'zh' ? n.textZh : n.textEn}
      </div>
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%`, background: config.color }}
        />
      </div>
    </motion.div>
  );
}

export default function NotificationCenter() {
  const notifications = useAppStore((s) => s.notifications);
  const dismiss = useAppStore((s) => s.dismissNotification);
  const [expanded, setExpanded] = useState(false);

  const visible = expanded ? notifications.slice(-10) : notifications.slice(-3);

  return (
    <div className={styles.container}>
      {notifications.length > 3 && !expanded && (
        <button className={styles.expandBtn} onClick={() => setExpanded(true)}>
          ▼ {notifications.length}
        </button>
      )}
      {expanded && (
        <button className={styles.collapseBtn} onClick={() => setExpanded(false)}>
          ▲
        </button>
      )}
      <AnimatePresence>
        {visible.map((n) => (
          <Toast key={n.id} n={n} onDismiss={() => dismiss(n.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
