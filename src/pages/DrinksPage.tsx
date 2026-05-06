import { useState, useCallback } from 'react';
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
  const credits = useAppStore((s) => s.credits);
  const purchasedDrinks = useAppStore((s) => s.purchasedDrinks);
  const buyDrink = useAppStore((s) => s.buyDrink);
  const totalPurchases = useAppStore((s) => s.totalPurchases);
  const pushNotification = useAppStore((s) => s.pushNotification);
  const setHasBoughtHidden = useAppStore((s) => s.setHasBoughtHidden);

  const [selected, setSelected] = useState<string | null>(null);
  const [drinkingId, setDrinkingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ name: string; reaction: string } | null>(null);

  const drink = drinks.find((d) => d.id === selected);
  const normalDrinks = drinks.filter((d) => !d.hidden);
  const hiddenDrinks = drinks.filter((d) => d.hidden);
  const total = totalPurchases();

  const handleBuy = useCallback((id: string) => {
    const d = drinks.find((x) => x.id === id);
    if (!d) return;
    const ok = buyDrink(id, d.price);
    if (!ok) return;

    setDrinkingId(id);
    setToast({ name: d.name[lang], reaction: d.reaction?.[lang] ?? '' });

    pushNotification({
      textZh: `🍺 点了一杯 ${d.name.zh}，花费 ₿${d.price}`,
      textEn: `🍺 Ordered ${d.name.en} for ₿${d.price}`,
      category: 'purchase',
    });

    if (d.hidden) setHasBoughtHidden();

    setTimeout(() => setDrinkingId(null), 3000);
    setTimeout(() => setToast(null), 4000);
  }, [buyDrink, lang, pushNotification, setHasBoughtHidden]);

  return (
    <div className={styles.container}>
      <NeonText color="#ff0080" size="lg">{t('drinks.title', lang)}</NeonText>

      {/* Wallet */}
      <div className={styles.wallet}>
        <span className={styles.walletIcon}>💳</span>
        <span>{t('drinks.balance', lang)}:</span>
        <span className={styles.walletAmount}>₿ {credits}</span>
      </div>

      {/* Normal drinks */}
      <div className={styles.grid}>
        {normalDrinks.map((d, i) => {
          const owned = purchasedDrinks[d.id] ?? 0;
          return (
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
                <div className={styles.glass} style={{ boxShadow: `0 0 20px ${d.glowColor}` }}>
                  <div
                    className={`${styles.liquid} ${drinkingId === d.id ? styles.liquidDrinking : ''}`}
                    style={{ background: d.color, boxShadow: `0 0 15px ${d.glowColor}` }}
                  />
                  <div className={styles.glassTop} />
                  <div className={styles.glassBody} style={{ borderColor: d.color }} />
                </div>

                <div className={styles.drinkName} style={{ color: d.color, textShadow: `0 0 10px ${d.color}` }}>
                  {d.name[lang]}
                </div>
                <div className={styles.price}>₿ {d.price}</div>
                {owned > 0 && <div className={styles.owned}>×{owned}</div>}
              </PixelCard>
            </motion.div>
          );
        })}
      </div>

      {/* Hidden drinks section */}
      {hiddenDrinks.length > 0 && (
        <>
          <NeonText color="#ff0040" size="sm">{t('drinks.hiddenTitle', lang)}</NeonText>
          <div className={styles.grid}>
            {hiddenDrinks.map((d, i) => {
              const unlocked = total >= (d.unlockAt ?? Infinity);
              return (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={unlocked ? styles.unlockGlow : undefined}
                >
                  <PixelCard
                    color={unlocked ? d.color : '#333'}
                    onClick={() => unlocked && setSelected(selected === d.id ? null : d.id)}
                  >
                    {unlocked ? (
                      <>
                        <div className={styles.glass} style={{ boxShadow: `0 0 20px ${d.glowColor}` }}>
                          <div
                            className={`${styles.liquid} ${drinkingId === d.id ? styles.liquidDrinking : ''}`}
                            style={{ background: d.color, boxShadow: `0 0 15px ${d.glowColor}` }}
                          />
                          <div className={styles.glassTop} />
                          <div className={styles.glassBody} style={{ borderColor: d.color }} />
                        </div>
                        <div className={styles.drinkName} style={{ color: d.color, textShadow: `0 0 10px ${d.color}` }}>
                          {d.name[lang]}
                        </div>
                        <div className={styles.price}>₿ {d.price}</div>
                      </>
                    ) : (
                      <>
                        <div className={styles.glass}>
                          <div className={styles.liquid} style={{ background: '#222' }} />
                          <div className={styles.glassTop} />
                          <div className={styles.glassBody} style={{ borderColor: '#333' }} />
                          <div className={styles.lockedOverlay}>
                            <div className={styles.lockedIcon}>🔒</div>
                            <div className={styles.lockedText}>{t('drinks.locked', lang)}</div>
                            <div className={styles.unlockHint}>
                              {lang === 'zh'
                                ? `再买${(d.unlockAt ?? 0) - total}杯解锁`
                                : `Buy ${(d.unlockAt ?? 0) - total} more`}
                            </div>
                          </div>
                        </div>
                        <div className={styles.drinkName} style={{ color: '#333' }}>???</div>
                        <div className={styles.price} style={{ color: '#333' }}>???</div>
                      </>
                    )}
                  </PixelCard>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {/* Detail panel with buy button */}
      <AnimatePresence>
        {drink && (
          <motion.div
            className={styles.detail}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            style={{ borderColor: drink.color, boxShadow: `0 0 30px ${drink.glowColor}` }}
          >
            <button className={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
            <h3 style={{ color: drink.color }}>{drink.name[lang]}</h3>
            <p className={styles.desc}>{drink.description[lang]}</p>
            <p className={styles.ingredients}>{drink.ingredients[lang]}</p>
            <div className={styles.detailActions}>
              <button
                className={styles.buyBtn}
                onClick={() => handleBuy(drink.id)}
                disabled={credits < drink.price}
              >
                {credits < drink.price
                  ? t('drinks.noCredits', lang)
                  : `${t('drinks.buy', lang)} ₿${drink.price}`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={styles.toast}
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
          >
            <div>{t('drinks.cheers', lang)} {toast.name}</div>
            {toast.reaction && <div className={styles.toastReaction}>{toast.reaction}</div>}
          </motion.div>
        )}
      </AnimatePresence>

      <Scanlines />
    </div>
  );
}
