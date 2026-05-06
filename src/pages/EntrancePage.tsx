import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import NeonText from '../components/NeonText';
import PixelButton from '../components/PixelButton';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import styles from './EntrancePage.module.css';

const PASSWORDS = ['2077', 'neon', 'cyber', 'bar'];

const NPC_TYPES = [
  { w: 50, h: 160, color: '#00000066', speed: 3 },
  { w: 70, h: 180, color: '#00000088', speed: 5 },
  { w: 40, h: 150, color: '#00000055', speed: 4 },
];

const FLOATING_TEXTS = [
  { zh: '24H 营业', en: 'OPEN 24/7', y: '15%', delay: 0 },
  { zh: '地下三层', en: 'B3 LEVEL', y: '22%', delay: 1.5 },
  { zh: '会员专属', en: 'MEMBERS ONLY', y: '78%', delay: 3 },
];

export default function EntrancePage() {
  const navigate = useNavigate();
  const lang = useAppStore((s) => s.lang);
  const setHasKnocked = useAppStore((s) => s.setHasKnocked);
  const setHasEnteredPassword = useAppStore((s) => s.setHasEnteredPassword);

  const [showPassword, setShowPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [knockCount, setKnockCount] = useState(0);
  const [npcType, setNpcType] = useState(0);
  const [npcVisible, setNpcVisible] = useState(false);
  const [lightning, setLightning] = useState(false);
  const [doorShaking, setDoorShaking] = useState(false);
  const knockTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const drops = useMemo(() =>
    Array.from({ length: 120 }, (_, i) => ({
      key: i,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2}s`,
      animationDuration: `${0.3 + Math.random() * 0.8}s`,
      opacity: 0.3 + Math.random() * 0.7,
    })), []);

  // Random NPC shadows
  useEffect(() => {
    const spawn = () => {
      setNpcType(Math.floor(Math.random() * NPC_TYPES.length));
      setNpcVisible(true);
      setTimeout(() => setNpcVisible(false), 2500);
    };
    const interval = setInterval(spawn, 7000 + Math.random() * 15000);
    return () => clearInterval(interval);
  }, []);

  // Random lightning
  useEffect(() => {
    const flash = () => {
      setLightning(true);
      setTimeout(() => setLightning(false), 100);
      setTimeout(() => { setLightning(true); setTimeout(() => setLightning(false), 60); }, 150);
    };
    const interval = setInterval(flash, 12000 + Math.random() * 20000);
    return () => clearInterval(interval);
  }, []);

  const handleDoorClick = useCallback(() => {
    setDoorShaking(true);
    setTimeout(() => setDoorShaking(false), 300);
    setKnockCount((c) => {
      const next = c + 1;
      clearTimeout(knockTimerRef.current);
      if (next >= 3) {
        setHasKnocked();
        setTimeout(() => setShowPassword(true), 400);
      } else {
        knockTimerRef.current = setTimeout(() => setKnockCount(0), 3000);
      }
      return next;
    });
  }, []);

  const handlePasswordSubmit = useCallback(() => {
    if (PASSWORDS.includes(passwordInput.toLowerCase().trim())) {
      setHasEnteredPassword();
      navigate('/bar');
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 1500);
    }
  }, [passwordInput, navigate]);

  const npc = NPC_TYPES[npcType];

  return (
    <div className={styles.container}>
      {/* Fog layers */}
      <div className={styles.fog1} />
      <div className={styles.fog2} />

      {/* Rain */}
      <div className={styles.rain}>
        {drops.map((d) => (
          <div
            key={d.key}
            className={styles.drop}
            style={{ left: d.left, animationDelay: d.animationDelay, animationDuration: d.animationDuration, opacity: d.opacity }}
          />
        ))}
      </div>

      {/* Puddle reflections */}
      <div className={styles.puddle} style={{ left: '20%' }} />
      <div className={styles.puddle} style={{ left: '70%' }} />

      {/* Lightning flash */}
      <AnimatePresence>
        {lightning && <motion.div className={styles.lightning} initial={{ opacity: 0.8 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} />}
      </AnimatePresence>

      {/* NPC shadow */}
      <AnimatePresence>
        {npcVisible && (
          <motion.div
            className={styles.npcShadow}
            style={{ width: npc.w, height: npc.h, background: `linear-gradient(transparent, ${npc.color} 30%, ${npc.color})` }}
            initial={{ x: '-15%', opacity: 0 }}
            animate={{ x: '115%', opacity: 0.7 }}
            exit={{ opacity: 0 }}
            transition={{ duration: npc.speed, ease: 'linear' }}
          />
        )}
      </AnimatePresence>

      {/* Neon sign on building */}
      <div className={styles.neonSign}>
        <span className={styles.neonText}>{lang === 'zh' ? '🍺 酒吧' : '🍺 BAR'}</span>
      </div>

      {/* Floating ambient text */}
      {FLOATING_TEXTS.map((ft, i) => (
        <div key={i} className={styles.floatingText} style={{ top: ft.y, animationDelay: `${ft.delay}s` }}>
          {lang === 'zh' ? ft.zh : ft.en}
        </div>
      ))}

      {/* Building facade */}
      <div className={styles.building}>
        <div className={styles.window} style={{ top: '10%', left: '15%' }} />
        <div className={styles.window} style={{ top: '10%', right: '15%' }} />
        <div className={styles.window} style={{ top: '35%', left: '15%' }} />
        <div className={styles.window} style={{ top: '35%', right: '15%' }} />
        <div className={styles.windowLit} style={{ top: '35%', left: '40%' }} />
      </div>

      {/* Main content */}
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

        {/* Pixel art door */}
        <motion.div
          className={styles.door}
          initial={{ scale: 0 }}
          animate={{ scale: 1, x: doorShaking ? [0, -4, 4, -2, 2, 0] : 0 }}
          transition={{ delay: 2, type: 'spring', stiffness: 100 }}
        >
          <div className={styles.doorFrame} onClick={handleDoorClick}>
            <div className={styles.doorSign}>🍺</div>
            <div className={styles.peephole} />
            <div className={styles.doorHandle} />
            <div className={styles.keyhole} />
            <div className={styles.doorLight} />
            {knockCount > 0 && !showPassword && (
              <div className={styles.knockRipple}>
                {Array.from({ length: knockCount }).map((_, i) => (
                  <div key={i} className={styles.knockDot}>!</div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Password mini-game */}
        <AnimatePresence>
          {showPassword && (
            <motion.div
              className={styles.passwordPanel}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <div className={styles.passwordHeader}>
                <span className={styles.passwordIcon}>🔒</span>
                <span className={styles.passwordLabel}>
                  {lang === 'zh' ? '门禁系统' : 'ACCESS TERMINAL'}
                </span>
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
              {passwordError && (
                <motion.div className={styles.passwordErrorText} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {lang === 'zh' ? '❌ 密码错误，再试一次' : '❌ ACCESS DENIED'}
                </motion.div>
              )}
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
