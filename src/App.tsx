import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import Navbar from './components/Navbar';
import NotificationCenter from './components/NotificationCenter';
import TerminalConsole from './components/TerminalConsole';
import ProgressPanel from './components/ProgressPanel';
import Atmosphere from './components/Atmosphere';
import ErrorBoundary from './components/ErrorBoundary';
import EntrancePage from './pages/EntrancePage';
import { useAppStore } from './store/useAppStore';
import styles from './App.module.css';

const BarScenePage = lazy(() => import('./pages/BarScenePage'));
const DrinksPage = lazy(() => import('./pages/DrinksPage'));
const CharactersPage = lazy(() => import('./pages/CharactersPage'));
const WorldPage = lazy(() => import('./pages/WorldPage'));

// Glitch transition with 3 phases: tear-out → static flash → tear-in
const pageVariants: Variants = {
  initial: {
    opacity: 0,
    clipPath: 'inset(0 0 100% 0)',
  },
  animate: {
    opacity: 1,
    clipPath: [
      'inset(0 0 100% 0)',
      'inset(42% 0 42% 0)',
      'inset(15% 0 65% 0)',
      'inset(60% 0 10% 0)',
      'inset(0 0 0% 0)',
    ],
    transition: { duration: 0.2, ease: 'linear' },
  },
  exit: {
    opacity: 0,
    clipPath: [
      'inset(0 0 0% 0)',
      'inset(60% 0 10% 0)',
      'inset(15% 0 65% 0)',
      'inset(42% 0 42% 0)',
      'inset(0 0 100% 0)',
    ],
    transition: { duration: 0.15, ease: 'linear' },
  },
};

function GlitchOverlay({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className={styles.glitchOverlay}>
      <div className={styles.scanBar} />
      <div className={styles.noiseLayer} />
      <div className={styles.rgbSplit} />
    </div>
  );
}

function PageWrapper({ children, onDone }: { children: React.ReactNode; onDone: () => void }) {
  const [phase, setPhase] = useState<'entering' | 'done'>('entering');

  return (
    <>
      <GlitchOverlay active={phase === 'entering'} />
      <motion.div
        className={styles.pageWrapper}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        onAnimationComplete={() => {
          if (phase === 'entering') {
            setPhase('done');
            onDone();
          }
        }}
        style={{ position: 'relative' }}
      >
        {children}
      </motion.div>
    </>
  );
}

function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/';
  const addVisitedPage = useAppStore((s) => s.addVisitedPage);
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);
  const terminalOpen = useAppStore((s) => s.terminalOpen);
  const progressOpen = useAppStore((s) => s.progressOpen);

  useEffect(() => {
    addVisitedPage(location.pathname);
  }, [location.pathname, addVisitedPage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        setTerminalOpen(!terminalOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [terminalOpen, setTerminalOpen]);

  return (
    <>
      <Atmosphere />
      {!hideNavbar && <Navbar />}
      <NotificationCenter />
      <TerminalConsole />
      <AnimatePresence>{progressOpen && <ProgressPanel />}</AnimatePresence>
      <AnimatePresence mode="wait">
        <Suspense fallback={<div style={{ flex: 1 }} />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper onDone={() => {}}><EntrancePage /></PageWrapper>} />
            <Route path="/bar" element={<PageWrapper onDone={() => {}}><BarScenePage /></PageWrapper>} />
            <Route path="/drinks" element={<PageWrapper onDone={() => {}}><DrinksPage /></PageWrapper>} />
            <Route path="/characters" element={<PageWrapper onDone={() => {}}><CharactersPage /></PageWrapper>} />
            <Route path="/world" element={<PageWrapper onDone={() => {}}><WorldPage /></PageWrapper>} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter basename="/cyberpunk-bar">
        <AppLayout />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
