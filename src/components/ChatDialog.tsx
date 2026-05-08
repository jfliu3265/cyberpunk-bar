import { motion, AnimatePresence } from 'framer-motion';
import TypewriterText from './TypewriterText';
import { t } from '../systems/i18n';
import type { Lang } from '../systems/i18n';
import styles from '../pages/CharactersPage.module.css';

interface CharInfo {
  avatar: string;
  name: { zh: string; en: string };
}

interface Props {
  char: CharInfo;
  lang: Lang;
  loading: boolean;
  aiText: string;
  userInput: string;
  setUserInput: (v: string) => void;
  onSend: () => void;
  onTypingDone: () => void;
  onClose: () => void;
}

export default function ChatDialog({
  char, lang, loading, aiText, userInput, setUserInput, onSend, onTypingDone, onClose,
}: Props) {
  return (
    <>
      <AnimatePresence>
        <motion.div
          className={styles.dialogue}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
        >
          <div className={styles.dialogueAvatar}>{char.avatar}</div>
          <div className={styles.dialogueContent}>
            <div className={styles.dialogueName} style={{ color: '#bf00ff' }}>
              {char.name[lang]}
              {loading && <span className={styles.loadingDot}>●</span>}
            </div>
            <div className={styles.dialogueText}>
              {aiText ? (
                <TypewriterText text={aiText} speed={35} onComplete={onTypingDone} />
              ) : loading ? (
                <span className={styles.thinking}>{t('characters.thinking', lang)}</span>
              ) : null}
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        <motion.div
          className={styles.inputBar}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <input
            className={styles.input}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSend()}
            placeholder={t('characters.inputPlaceholder', lang)}
            disabled={loading}
          />
          <button
            className={styles.sendBtn}
            onClick={onSend}
            disabled={loading || !userInput.trim()}
          >
            {t('characters.send', lang)}
          </button>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
