import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PixelCard from '../components/PixelCard';
import NeonText from '../components/NeonText';
import TypewriterText from '../components/TypewriterText';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import { chatCompletion, generateSpeech } from '../systems/pollinations';
import {
  characters,
  getTimeOfDay,
  getCrossDialogue,
} from '../data/characters';
import styles from './CharactersPage.module.css';

type Mode = 'select' | 'talk' | 'cross';

export default function CharactersPage() {
  const lang = useAppStore((s) => s.lang);
  const charVisits = useAppStore((s) => s.charVisits);
  const addCharVisit = useAppStore((s) => s.addCharVisit);

  const [mode, setMode] = useState<Mode>('select');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [secondId, setSecondId] = useState<string | null>(null);
  const [aiText, setAiText] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingDone, setTypingDone] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const chatHistory = useRef<{ role: 'system' | 'user' | 'assistant'; content: string }[]>([]);

  const char = characters.find((c) => c.id === activeId);
  const timeOfDay = getTimeOfDay();
  const crossDialogue = mode === 'cross' && activeId && secondId
    ? getCrossDialogue(activeId, secondId) ?? null
    : null;
  const [crossIdx, setCrossIdx] = useState(0);

  useEffect(() => () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (audioUrlRef.current) { URL.revokeObjectURL(audioUrlRef.current); audioUrlRef.current = null; }
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const fetchAiReply = useCallback(async (userMsg: string) => {
    if (!char) return;
    setLoading(true);
    setAiText('');
    setTypingDone(false);
    stopAudio();

    const langKey = lang as 'zh' | 'en';
    if (chatHistory.current.length === 0) {
      chatHistory.current = [
        { role: 'system', content: char.systemPrompt[langKey] },
      ];
    }
    chatHistory.current.push({ role: 'user', content: userMsg });

    try {
      const reply = await chatCompletion(chatHistory.current);
      chatHistory.current.push({ role: 'assistant', content: reply });
      setAiText(reply);

      // Fetch TTS in background
      generateSpeech(reply, char.voice)
        .then((url) => {
          if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.play().catch(() => {});
        })
        .catch(() => {});
    } catch {
      setAiText(lang === 'zh' ? '…信号干扰，再说一次？' : '...Signal interference. Say that again?');
    } finally {
      setLoading(false);
    }
  }, [char, lang, stopAudio]);

  const handleSelectChar = useCallback((id: string) => {
    const c = characters.find((ch) => ch.id === id);
    if (!c) return;
    setActiveId(id);
    setMode('talk');
    addCharVisit(id);
    chatHistory.current = [];

    // Generate first AI greeting based on time + visits
    const visits = charVisits[id] ?? 0;
    let firstMsg = 'Hello';
    if (visits === 0) {
      firstMsg = lang === 'zh'
        ? `一位新客人走了进来。现在是${timeOfDay === 'morning' ? '早晨' : timeOfDay === 'afternoon' ? '下午' : timeOfDay === 'evening' ? '晚上' : '深夜'}。`
        : `A new customer walks in. It's ${timeOfDay}.`;
    } else {
      firstMsg = lang === 'zh'
        ? `这位客人又来了，已经是第${visits + 1}次了。跟他打个招呼吧。`
        : `This customer is back for the ${visits + 1}th time. Greet them.`;
    }
    fetchAiReply(firstMsg);
  }, [addCharVisit, charVisits, fetchAiReply, lang, timeOfDay]);

  const handleUserChat = useCallback((msg: string) => {
    fetchAiReply(msg);
  }, [fetchAiReply]);

  const handleBack = useCallback(() => {
    stopAudio();
    setMode('select');
    setActiveId(null);
    setSecondId(null);
    setAiText('');
    setLoading(false);
    setTypingDone(false);
    chatHistory.current = [];
  }, [stopAudio]);

  const handleNextCross = useCallback(() => {
    if (!crossDialogue) return;
    if (!typingDone) {
      setTypingDone(true);
      return;
    }
    if (crossIdx < crossDialogue.lines.length - 1) {
      setCrossIdx(crossIdx + 1);
      setTypingDone(false);
    } else {
      stopAudio();
      setMode('select');
      setActiveId(null);
      setSecondId(null);
      setCrossIdx(0);
    }
  }, [crossDialogue, crossIdx, typingDone, stopAudio]);

  const handleCrossTalk = useCallback((id: string) => {
    if (!activeId || id === activeId) return;
    stopAudio();
    setSecondId(id);
    setCrossIdx(0);
    setTypingDone(false);
    setMode('cross');
  }, [activeId, stopAudio]);

  const [userInput, setUserInput] = useState('');

  const handleSend = useCallback(() => {
    const msg = userInput.trim();
    if (!msg || loading) return;
    setUserInput('');
    handleUserChat(msg);
  }, [userInput, loading, handleUserChat]);

  const crossLine = crossDialogue?.lines[crossIdx];
  const crossSpeaker = crossLine ? characters.find((c) => c.id === crossLine.speaker) : null;

  return (
    <div className={styles.container}>
      <NeonText color="#bf00ff" size="lg">{t('characters.title', lang)}</NeonText>

      <div className={styles.grid}>
        {characters.map((c, i) => {
          const isActive = activeId === c.id;
          const isSecond = secondId === c.id;
          const visits = charVisits[c.id] ?? 0;

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.15 }}
            >
              <PixelCard
                color={isActive ? '#ff0080' : isSecond ? '#39ff14' : '#bf00ff'}
                onClick={() => {
                  if (mode === 'talk' && !isActive) handleCrossTalk(c.id);
                  else if (mode === 'select') handleSelectChar(c.id);
                }}
              >
                <div className={styles.avatar}>{c.avatar}</div>
                <div className={styles.charName}>{c.name[lang]}</div>
                <div className={styles.charRole}>{c.role[lang]}</div>
                {visits > 0 && (
                  <div className={styles.visitBadge}>×{visits}</div>
                )}
              </PixelCard>
            </motion.div>
          );
        })}
      </div>

      {mode === 'talk' && (
        <div className={styles.modeHint}>
          {lang === 'zh' ? '点击另一个角色发起联动对话' : 'Tap another character for cross-talk'}
        </div>
      )}

      {/* AI Chat dialogue */}
      <AnimatePresence>
        {mode === 'talk' && char && (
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
                  <TypewriterText
                    text={aiText}
                    speed={35}
                    onComplete={() => setTypingDone(true)}
                  />
                ) : loading ? (
                  <span className={styles.thinking}>{lang === 'zh' ? '正在思考…' : 'Thinking...'}</span>
                ) : null}
              </div>
            </div>
            <button className={styles.closeBtn} onClick={handleBack}>✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User input bar */}
      <AnimatePresence>
        {mode === 'talk' && (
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
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={lang === 'zh' ? '输入你想说的话…' : 'Type your message...'}
              disabled={loading}
            />
            <button
              className={styles.sendBtn}
              onClick={handleSend}
              disabled={loading || !userInput.trim()}
            >
              {lang === 'zh' ? '发送' : 'SEND'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cross dialogue */}
      <AnimatePresence>
        {mode === 'cross' && crossSpeaker && crossLine && (
          <motion.div
            className={styles.dialogue}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            onClick={handleNextCross}
          >
            <div className={styles.dialogueAvatar}>{crossSpeaker.avatar}</div>
            <div className={styles.dialogueContent}>
              <div className={styles.dialogueName} style={{ color: '#39ff14' }}>
                {crossSpeaker.name[lang]}
              </div>
              <div className={styles.dialogueText}>
                <TypewriterText
                  text={crossLine.text[lang]}
                  speed={35}
                  onComplete={() => setTypingDone(true)}
                />
              </div>
              <div className={styles.dialogueHint} style={{ color: '#39ff1466' }}>
                [{crossIdx + 1}/{crossDialogue!.lines.length}]
              </div>
            </div>
            <button className={styles.closeBtn} onClick={(e) => { e.stopPropagation(); handleBack(); }}>✕</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
