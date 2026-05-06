import { useAppStore, ACHIEVEMENTS, ALL_PAGES } from '../store/useAppStore';
import { characters } from '../data/characters';
import { drinks } from '../data/drinks';
import styles from './ProgressPanel.module.css';

export default function ProgressPanel() {
  const lang = useAppStore((s) => s.lang);
  const setProgressOpen = useAppStore((s) => s.setProgressOpen);
  const unlocked = useAppStore((s) => s.unlockedAchievements);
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

  return (
    <div className={styles.overlay} onClick={() => setProgressOpen(false)}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span>{lang === 'zh' ? '📊 探索进度' : '📊 PROGRESS'}</span>
          <button className={styles.closeBtn} onClick={() => setProgressOpen(false)}>✕</button>
        </div>

        {/* Overall progress bar */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>{lang === 'zh' ? '总进度' : 'OVERALL'}</div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${overallPct}%` }} />
          </div>
          <div className={styles.progressLabel}>{overallPct}%</div>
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
            {ACHIEVEMENTS.map((ach) => {
              const done = unlocked.includes(ach.id);
              return (
                <div key={ach.id} className={`${styles.achCard} ${done ? styles.achDone : ''}`}>
                  <span className={styles.achIcon}>{done ? ach.icon : '🔒'}</span>
                  <div className={styles.achInfo}>
                    <div className={styles.achName}>{done ? (lang === 'zh' ? ach.nameZh : ach.nameEn) : '???'}</div>
                    <div className={styles.achDesc}>{done ? (lang === 'zh' ? ach.descZh : ach.descEn) : (lang === 'zh' ? ach.descZh : ach.descEn)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
