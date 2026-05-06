import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PixelCard from '../components/PixelCard';
import NeonText from '../components/NeonText';
import Scanlines from '../components/Scanlines';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import { drinks } from '../data/drinks';
import styles from './DrinksPage.module.css';

export default function DrinksPage() {
  const lang = useAppStore((s) => s.lang);
  const [selected, setSelected] = useState<string | null>(null);
  const drink = drinks.find((d) => d.id === selected);

  return (
    <div className={styles.container}>
      <NeonText color="#ff0080" size="lg">{t('drinks.title', lang)}</NeonText>

      <div className={styles.grid}>
        {drinks.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <PixelCard
              color={d.color}
              onClick={() => setSelected(selected === d.id ? null : d.id)}
            >
              {/* Pixel art drink glass */}
              <div className={styles.glass} style={{ boxShadow: `0 0 20px ${d.glowColor}` }}>
                <div className={styles.liquid} style={{ background: d.color, boxShadow: `0 0 15px ${d.glowColor}` }} />
                <div className={styles.glassTop} />
                <div className={styles.glassBody} style={{ borderColor: d.color }} />
              </div>

              <div className={styles.drinkName} style={{ color: d.color, textShadow: `0 0 10px ${d.color}` }}>
                {d.name[lang]}
              </div>
              <div className={styles.price}>{d.price}</div>
            </PixelCard>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {drink && (
          <motion.div
            className={styles.detail}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            style={{ borderColor: drink.color, boxShadow: `0 0 30px ${drink.glowColor}` }}
          >
            <h3 style={{ color: drink.color }}>{drink.name[lang]}</h3>
            <p className={styles.desc}>{drink.description[lang]}</p>
            <p className={styles.ingredients}>{drink.ingredients[lang]}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <Scanlines />
    </div>
  );
}
