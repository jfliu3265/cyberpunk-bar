import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PixelCard from '../components/PixelCard';
import NeonText from '../components/NeonText';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import { characters } from '../data/characters';
import styles from './CharactersPage.module.css';

export default function CharactersPage() {
  const lang = useAppStore((s) => s.lang);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const char = characters.find((c) => c.id === activeId);

  const handleSelect = (id: string) => {
    setActiveId(activeId === id ? null : id);
    setDialogueIdx(0);
  };

  const nextDialogue = () => {
    if (!char) return;
    if (dialogueIdx < char.dialogues.length - 1) {
      setDialogueIdx(dialogueIdx + 1);
    } else {
      setDialogueIdx(0);
    }
  };

  return (
    <div className={styles.container}>
      <NeonText color="#bf00ff" size="lg">{t('characters.title', lang)}</NeonText>

      <div className={styles.grid}>
        {characters.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.15 }}
          >
            <PixelCard
              color={activeId === c.id ? '#ff0080' : '#bf00ff'}
              onClick={() => handleSelect(c.id)}
            >
              <div className={styles.avatar}>{c.avatar}</div>
              <div className={styles.charName}>{c.name[lang]}</div>
              <div className={styles.charRole}>{c.role[lang]}</div>
            </PixelCard>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {char && (
          <motion.div
            className={styles.dialogue}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            onClick={nextDialogue}
          >
            <div className={styles.dialogueAvatar}>{char.avatar}</div>
            <div className={styles.dialogueContent}>
              <div className={styles.dialogueName} style={{ color: '#bf00ff' }}>{char.name[lang]}</div>
              <div className={styles.dialogueText}>{char.dialogues[dialogueIdx][lang]}</div>
              <div className={styles.dialogueHint}>[{dialogueIdx + 1}/{char.dialogues.length}] TAP TO CONTINUE</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
