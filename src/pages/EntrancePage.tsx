import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import NeonText from '../components/NeonText';
import PixelButton from '../components/PixelButton';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import styles from './EntrancePage.module.css';

export default function EntrancePage() {
  const navigate = useNavigate();
  const lang = useAppStore((s) => s.lang);

  const drops = useMemo(() =>
    Array.from({ length: 80 }, (_, i) => ({
      key: i,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2}s`,
      animationDuration: `${0.5 + Math.random() * 1}s`,
    })), []);

  return (
    <div className={styles.container}>
      {/* Rain effect */}
      <div className={styles.rain}>
        {drops.map((d) => (
          <div
            key={d.key}
            className={styles.drop}
            style={{
              left: d.left,
              animationDelay: d.animationDelay,
              animationDuration: d.animationDuration,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <motion.div
        className={styles.content}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      >
        {/* Glitch title */}
        <div className={styles.glitchWrapper}>
          <NeonText color="#ff0080" size="xl" className={styles.title}>
            {t('entrance.title', lang)}
          </NeonText>
          <NeonText color="#00f0ff" size="xl" className={`${styles.title} ${styles.titleCopy}`}>
            {t('entrance.title', lang)}
          </NeonText>
        </div>

        <motion.p
          className={styles.subtitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          {t('entrance.subtitle', lang)}
        </motion.p>

        {/* Pixel art door */}
        <motion.div
          className={styles.door}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2, type: 'spring', stiffness: 100 }}
        >
          <div className={styles.doorFrame}>
            <div className={styles.doorSign}>🍺</div>
            <div className={styles.doorHandle} />
            <div className={styles.doorLight} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1 }}
        >
          <PixelButton color="#ff0080" onClick={() => navigate('/bar')}>
            {t('entrance.enter', lang)}
          </PixelButton>
        </motion.div>

        <Scanlines />
      </motion.div>
    </div>
  );
}
