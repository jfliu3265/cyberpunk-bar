import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore, ACHIEVEMENTS, ALL_PAGES, RARITY_COLORS } from '../store/useAppStore';
import { characters } from '../data/characters';
import { drinks } from '../data/drinks';
import styles from './ProgressPanel.module.css';

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function ProgressPanel() {
  const lang = useAppStore((s) => s.lang);
  const setProgressOpen = useAppStore((s) => s.setProgressOpen);
  const unlocked = useAppStore((s) => s.unlockedAchievements);
  const achievementTimes = useAppStore((s) => s.achievementTimes);
  const purchasedDrinks = useAppStore((s) => s.purchasedDrinks);
  const charVisits = useAppStore((s) => s.charVisits);
  const visitedPages = useAppStore((s) => s.visitedPages);
  const credits = useAppStore((s) => s.credits);

  const normalDrinks = drinks.filter((d) => !d.hidden);
  const uniqueDrinks = Object.keys(purchasedDrinks).filter((id) => purchasedDrinks[id] > 0).length;
  const totalBought = Object.values(purchasedDrinks).reduce((a, b) => a + b, 0);
  const charsTalked = Object.keys(charVisits).filter((id) => charVisits[id] > 0).length;
  const pagesVisited = visitedPages.filter((p) => ALL_PAGES.includes(p)).length;

  const overallPct = Math.round(
    ((unlocked.length / ACHIEVEMENTS.length) * 25 +
      (uniqueDrinks / normalDrinks.length) * 25 +
      (charsTalked / characters.length) * 25 +
      (pagesVisited / ALL_PAGES.length) * 25)
  );

  const secretCount = ACHIEVEMENTS.filter((a) => a.secret).length;
  const secretFound = ACHIEVEMENTS.filter((a) => a.secret && unlocked.includes(a.id)).length;

  return (
    <div className={styles.overlay} onClick={() => setProgressOpen(false)}>
      <motion.div
        className={styles.panel}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className={styles.header}>
          <span>{lang === 'zh' ? '📊 探索进度' : '📊 PROGRESS'}</span>
          <button className={styles.closeBtn} onClick={() => setProgressOpen(false)}>✕</button>
        </div>

        {/* Overall progress bar */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '总进度' : 'OVERALL'}</div>
          <div className={styles.progressBar}>
            <motion.div
              className={styles.progressFill}
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <div className={styles.progressLabel}>{overallPct}% ({unlocked.length}/{ACHIEVEMENTS.length})</div>
        </div>

        {/* Stats grid */}
        <div className={styles.statsGrid}>
          <div className={styles.stat}>
            <div className={styles.statValue}>₿{credits}</div>
            <div className={styles.statLabel}>{lang === 'zh' ? '余额' : 'CREDITS'}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statValue}>{totalBought}</div>
            <div className={styles.statLabel}>{lang === 'zh' ? '已购饮品' : 'DRINKS'}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statValue}>{charsTalked}/{characters.length}</div>
            <div className={styles.statLabel}>{lang === 'zh' ? '对话角色' : 'CHATTED'}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statValue}>{pagesVisited}/{ALL_PAGES.length}</div>
            <div className={styles.statLabel}>{lang === 'zh' ? '探索页面' : 'PAGES'}</div>
          </div>
        </div>

        {/* Secret discovery counter */}
        <div className={styles.secretBar}>
          <span className={styles.secretLabel}>
            {lang === 'zh' ? '🔮 隐藏彩蛋' : '🔮 SECRETS'}
          </span>
          <span className={styles.secretValue}>{secretFound}/{secretCount}</span>
        </div>

        {/* Category progress bars */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '饮品图鉴' : 'DRINK COLLECTION'}</div>
          <div className={styles.barRow}>
            <div className={styles.barTrack}>
              <div className={styles.barFill} style={{ width: `${(uniqueDrinks / normalDrinks.length) * 100}%`, background: '#ccff00' }} />
            </div>
            <span className={styles.barLabel}>{uniqueDrinks}/{normalDrinks.length}</span>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '角色关系' : 'CHARACTER BONDS'}</div>
          <div className={styles.barRow}>
            <div className={styles.barTrack}>
              <div className={styles.barFill} style={{ width: `${(charsTalked / characters.length) * 100}%`, background: '#bf00ff' }} />
            </div>
            <span className={styles.barLabel}>{charsTalked}/{characters.length}</span>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '地图探索' : 'MAP EXPLORATION'}</div>
          <div className={styles.barRow}>
            <div className={styles.barTrack}>
              <div className={styles.barFill} style={{ width: `${(pagesVisited / ALL_PAGES.length) * 100}%`, background: '#00f0ff' }} />
            </div>
            <span className={styles.barLabel}>{pagesVisited}/{ALL_PAGES.length}</span>
          </div>
        </div>

        {/* Achievements */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '成就' : 'ACHIEVEMENTS'}</div>
          <div className={styles.achGrid}>
            <AnimatePresence>
              {ACHIEVEMENTS.map((ach) => {
                const done = unlocked.includes(ach.id);
                const rarityColor = RARITY_COLORS[ach.rarity];
                const isSecret = ach.secret && !done;
                return (
                  <motion.div
                    key={ach.id}
                    className={`${styles.achCard} ${done ? styles.achDone : ''}`}
                    style={done ? { borderColor: `${rarityColor}66` } : undefined}
                    initial={false}
                    animate={done ? { scale: [1, 1.02, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <span className={styles.achIcon} style={done ? { filter: `drop-shadow(0 0 8px ${rarityColor})` } : undefined}>
                      {done ? ach.icon : (isSecret ? '❓' : '🔒')}
                    </span>
                    <div className={styles.achInfo}>
                      <div className={styles.achName} style={done ? { color: rarityColor } : undefined}>
                        {done
                          ? (lang === 'zh' ? ach.nameZh : ach.nameEn)
                          : (isSecret ? '???' : (lang === 'zh' ? ach.nameZh : ach.nameEn))}
                      </div>
                      <div className={styles.achDesc}>
                        {done
                          ? (lang === 'zh' ? ach.descZh : ach.descEn)
                          : (lang === 'zh' ? ach.hintZh : ach.hintEn)}
                      </div>
                      {done && achievementTimes[ach.id] && (
                        <div className={styles.achTime}>{formatTime(achievementTimes[ach.id])}</div>
                      )}
                    </div>
                    <span className={styles.achRarity} style={{ color: rarityColor }}>
                      {ach.rarity === 'legendary' ? '★★★' : ach.rarity === 'epic' ? '★★' : ach.rarity === 'rare' ? '★' : ''}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
