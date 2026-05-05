import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PixelCard from '../components/PixelCard';
import NeonText from '../components/NeonText';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import { worldEntries } from '../data/world';
import styles from './WorldPage.module.css';

const COLORS = ['#00f0ff', '#ff0080', '#bf00ff', '#39ff14', '#ff6600'];

export default function WorldPage() {
  const lang = useAppStore((s) => s.lang);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className={styles.container}>
      <NeonText color="#39ff14" size="lg">{t('world.title', lang)}</NeonText>

      <div className={styles.list}>
        {worldEntries.map((entry, i) => {
          const color = COLORS[i % COLORS.length];
          const isOpen = expanded === entry.id;

          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
            >
              <PixelCard
                color={color}
                onClick={() => setExpanded(isOpen ? null : entry.id)}
                className={styles.entry}
              >
                <div className={styles.entryHeader}>
                  <span className={styles.entryIcon}>{entry.icon}</span>
                  <span className={styles.entryTitle} style={{ color, textShadow: `0 0 10px ${color}` }}>
                    {entry.title[lang]}
                  </span>
                  <span className={styles.entryArrow} style={{ color }}>{isOpen ? '▲' : '▼'}</span>
                </div>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className={styles.entryBody}
                    >
                      <p style={{ borderColor: color }} className={styles.entryText}>
                        {entry.content[lang]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </PixelCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
