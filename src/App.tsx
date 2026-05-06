import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import EntrancePage from './pages/EntrancePage';

const BarScenePage = lazy(() => import('./pages/BarScenePage'));
const DrinksPage = lazy(() => import('./pages/DrinksPage'));
const CharactersPage = lazy(() => import('./pages/CharactersPage'));
const WorldPage = lazy(() => import('./pages/WorldPage'));

function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Suspense fallback={<div style={{ flex: 1 }} />}>
        <Routes>
          <Route path="/" element={<EntrancePage />} />
          <Route path="/bar" element={<BarScenePage />} />
          <Route path="/drinks" element={<DrinksPage />} />
          <Route path="/characters" element={<CharactersPage />} />
          <Route path="/world" element={<WorldPage />} />
        </Routes>
      </Suspense>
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
