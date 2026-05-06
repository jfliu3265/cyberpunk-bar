import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import styles from './NotificationCenter.module.css';

export default function NotificationCenter() {
  const lang = useAppStore((s) => s.lang);
  const notifications = useAppStore((s) => s.notifications);
  const dismiss = useAppStore((s) => s.dismissNotification);

  return (
    <div className={styles.container}>
      <AnimatePresence>
        {notifications.slice(-3).map((n) => (
          <motion.div
            key={n.id}
            className={styles.toast}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            onClick={() => dismiss(n.id)}
          >
            {lang === 'zh' ? n.textZh : n.textEn}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
