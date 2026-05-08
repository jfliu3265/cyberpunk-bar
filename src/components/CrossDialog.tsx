import { motion, AnimatePresence } from 'framer-motion';
import TypewriterText from './TypewriterText';
import type { Lang } from '../systems/i18n';
import styles from '../pages/CharactersPage.module.css';

interface CharInfo {
  avatar: string;
  name: { zh: string; en: string };
}

interface Props {
  speaker: CharInfo;
  lang: Lang;
  text: { zh: string; en: string };
  index: number;
  total: number;
  onTypingDone: () => void;
  onNext: () => void;
  onClose: () => void;
}

export default function CrossDialog({ speaker, lang, text, index, total, onTypingDone, onNext, onClose }: Props) {
  return (
    <AnimatePresence>
      <motion.div
        className={styles.dialogue}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        onClick={onNext}
      >
        <div className={styles.dialogueAvatar}>{speaker.avatar}</div>
        <div className={styles.dialogueContent}>
          <div className={styles.dialogueName} style={{ color: '#39ff14' }}>
            {speaker.name[lang]}
          </div>
          <div className={styles.dialogueText}>
            <TypewriterText text={text[lang]} speed={35} onComplete={onTypingDone} />
          </div>
          <div className={styles.dialogueHint} style={{ color: '#39ff1466' }}>
            [{index + 1}/{total}]
          </div>
        </div>
        <button className={styles.closeBtn} onClick={(e) => { e.stopPropagation(); onClose(); }}>✕</button>
      </motion.div>
    </AnimatePresence>
  );
}
