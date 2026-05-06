import { useMemo, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import NeonText from '../components/NeonText';
import PixelButton from '../components/PixelButton';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import styles from './EntrancePage.module.css';

const PASSWORDS = ['2077', 'neon', 'cyber', 'bar'];

export default function EntrancePage() {
  const navigate = useNavigate();
  const lang = useAppStore((s) => s.lang);

  const [showPassword, setShowPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [knockCount, setKnockCount] = useState(0);
  const [npcVisible, setNpcVisible] = useState(false);

  const drops = useMemo(() =>
    Array.from({ length: 80 }, (_, i) => ({
      key: i,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2}s`,
      animationDuration: `${0.5 + Math.random() * 1}s`,
    })), []);

  // Random NPC shadows
  useEffect(() => {
    const interval = setInterval(() => {
      setNpcVisible(true);
      setTimeout(() => setNpcVisible(false), 2000);
    }, 8000 + Math.random() * 12000);
    return () => clearInterval(interval);
  }, []);

  const handleDoorClick = useCallback(() => {
    setKnockCount((c) => c + 1);
    if (knockCount >= 2) {
      setShowPassword(true);
    }
  }, [knockCount]);

  const handlePasswordSubmit = useCallback(() => {
    if (PASSWORDS.includes(passwordInput.toLowerCase().trim())) {
      navigate('/bar');
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 1500);
    }
  }, [passwordInput, navigate]);

  return (
    <div className={styles.container}>
      <div className={styles.rain}>
        {drops.map((d) => (
          <div
            key={d.key}
            className={styles.drop}
            style={{ left: d.left, animationDelay: d.animationDelay, animationDuration: d.animationDuration }}
          />
        ))}
      </div>

      {/* NPC shadow */}
      <AnimatePresence>
        {npcVisible && (
          <motion.div
            className={styles.npcShadow}
            initial={{ x: '-10%', opacity: 0 }}
            animate={{ x: '110%', opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3, ease: 'linear' }}
          />
        )}
      </AnimatePresence>

      <motion.div
        className={styles.content}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      >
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

        {/* Pixel art door - clickable for knock/password */}
        <motion.div
          className={styles.door}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2, type: 'spring', stiffness: 100 }}
        >
          <div className={styles.doorFrame} onClick={handleDoorClick}>
            <div className={styles.doorSign}>🍺</div>
            <div className={styles.doorHandle} />
            <div className={styles.doorLight} />
            {knockCount > 0 && knockCount < 3 && (
              <div className={styles.knockHint}>
                {lang === 'zh' ? `敲了${knockCount}下...` : `Knocked ${knockCount}x...`}
              </div>
            )}
          </div>
        </motion.div>

        {/* Password mini-game */}
        <AnimatePresence>
          {showPassword && (
            <motion.div
              className={styles.passwordPanel}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <div className={styles.passwordLabel}>
                {lang === 'zh' ? '门禁密码' : 'ACCESS CODE'}
              </div>
              <div className={styles.passwordRow}>
                <input
                  className={`${styles.passwordInput} ${passwordError ? styles.passwordError : ''}`}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                  placeholder="****"
                  autoFocus
                />
                <PixelButton color="#bf00ff" onClick={handlePasswordSubmit}>
                  {lang === 'zh' ? '确认' : 'OK'}
                </PixelButton>
              </div>
              <div className={styles.passwordHint}>
                {lang === 'zh' ? '提示: 年份 / 赛博 / 霓虹 / 酒吧' : 'Hint: year / cyber / neon / bar'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showPassword && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3, duration: 1 }}
          >
            <PixelButton color="#ff0080" onClick={() => navigate('/bar')}>
              {t('entrance.enter', lang)}
            </PixelButton>
          </motion.div>
        )}

        <Scanlines />
      </motion.div>
    </div>
  );
}
