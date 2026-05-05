import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import EntrancePage from './pages/EntrancePage';
import BarScenePage from './pages/BarScenePage';
import DrinksPage from './pages/DrinksPage';
import CharactersPage from './pages/CharactersPage';
import WorldPage from './pages/WorldPage';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<EntrancePage />} />
        <Route path="/bar" element={<BarScenePage />} />
        <Route path="/drinks" element={<DrinksPage />} />
        <Route path="/characters" element={<CharactersPage />} />
        <Route path="/world" element={<WorldPage />} />
      </Routes>
    </BrowserRouter>
  );
}
