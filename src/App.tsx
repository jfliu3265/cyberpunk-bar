import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import Navbar from './components/Navbar';
import NotificationCenter from './components/NotificationCenter';
import TerminalConsole from './components/TerminalConsole';
import ProgressPanel from './components/ProgressPanel';
import Atmosphere from './components/Atmosphere';
import EntrancePage from './pages/EntrancePage';
import { useAppStore } from './store/useAppStore';
import styles from './App.module.css';

const BarScenePage = lazy(() => import('./pages/BarScenePage'));
const DrinksPage = lazy(() => import('./pages/DrinksPage'));
const CharactersPage = lazy(() => import('./pages/CharactersPage'));
const WorldPage = lazy(() => import('./pages/WorldPage'));

const pageVariants: Variants = {
  initial: {
    opacity: 0,
    filter: 'hue-rotate(90deg) brightness(3)',
    clipPath: 'inset(0 0 100% 0)',
  },
  animate: {
    opacity: 1,
    filter: 'hue-rotate(0deg) brightness(1)',
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.4, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    filter: 'hue-rotate(-90deg) brightness(3)',
    clipPath: 'inset(100% 0 0 0)',
    transition: { duration: 0.3, ease: 'easeIn' },
  },
};

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className={styles.pageWrapper}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/';
  const addVisitedPage = useAppStore((s) => s.addVisitedPage);
  const setTerminalOpen = useAppStore((s) => s.setTerminalOpen);
  const terminalOpen = useAppStore((s) => s.terminalOpen);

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
      <ProgressPanel />
      <AnimatePresence mode="wait">
        <Suspense fallback={<div style={{ flex: 1 }} />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><EntrancePage /></PageWrapper>} />
            <Route path="/bar" element={<PageWrapper><BarScenePage /></PageWrapper>} />
            <Route path="/drinks" element={<PageWrapper><DrinksPage /></PageWrapper>} />
            <Route path="/characters" element={<PageWrapper><CharactersPage /></PageWrapper>} />
            <Route path="/world" element={<PageWrapper><WorldPage /></PageWrapper>} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
