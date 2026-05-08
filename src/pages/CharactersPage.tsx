import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import PixelCard from '../components/PixelCard';
import NeonText from '../components/NeonText';
import ChatDialog from '../components/ChatDialog';
import CrossDialog from '../components/CrossDialog';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import { chatCompletion, generateSpeech, ApiError } from '../systems/pollinations';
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
  }, [activeId]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (audioUrlRef.current) { URL.revokeObjectURL(audioUrlRef.current); audioUrlRef.current = null; }
  }, []);

  const fetchAiReply = useCallback(async (userMsg: string) => {
    if (!char) return;
    setLoading(true);
    setAiText('');
    setTypingDone(false);
    stopAudio();

    const langKey = lang as 'zh' | 'en';
    if (chatHistory.current.length === 0) {
      chatHistory.current = [{ role: 'system', content: char.systemPrompt[langKey] }];
    }
    chatHistory.current.push({ role: 'user', content: userMsg });

    try {
      const reply = await chatCompletion(chatHistory.current);
      chatHistory.current.push({ role: 'assistant', content: reply });
      setAiText(reply);

      generateSpeech(reply, char.voice)
        .then((url) => {
          if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.play().catch(() => {});
        })
        .catch(() => {});
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : t('error.signalInterference', lang);
      setAiText(msg);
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
    if (!typingDone) { setTypingDone(true); return; }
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
    fetchAiReply(msg);
  }, [userInput, loading, fetchAiReply]);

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
                {visits > 0 && <div className={styles.visitBadge}>×{visits}</div>}
              </PixelCard>
            </motion.div>
          );
        })}
      </div>

      {mode === 'talk' && (
        <div className={styles.modeHint}>{t('characters.crossHint', lang)}</div>
      )}

      {mode === 'talk' && char && (
        <ChatDialog
          char={char}
          lang={lang}
          loading={loading}
          aiText={aiText}
          userInput={userInput}
          setUserInput={setUserInput}
          onSend={handleSend}
          onTypingDone={() => setTypingDone(true)}
          onClose={handleBack}
        />
      )}

      {mode === 'cross' && crossSpeaker && crossLine && crossDialogue && (
        <CrossDialog
          speaker={crossSpeaker}
          lang={lang}
          text={crossLine.text}
          index={crossIdx}
          total={crossDialogue.lines.length}
          onTypingDone={() => setTypingDone(true)}
          onNext={handleNextCross}
          onClose={handleBack}
        />
      )}
    </div>
  );
}
