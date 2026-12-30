import { lazy, Suspense, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ThemeController } from './components/ThemeController';
import { Home } from './pages/Home';
import { Now } from './pages/Now';

const EasterEggSplit = lazy(() => import('./components/EasterEggSplit').then((m) => ({ default: m.EasterEggSplit })));

function App() {
  const [easterEggActive, setEasterEggActive] = useState(false);

  return (
    <Router basename={import.meta.env.BASE_URL}>
      <ThemeController />
      <Header onLogoTripleClick={() => setEasterEggActive(true)} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/now" element={<Now />} />
      </Routes>

      <Footer />

      {easterEggActive && (
        <Suspense fallback={null}>
          <EasterEggSplit isActive onClose={() => setEasterEggActive(false)} />
        </Suspense>
      )}
    </Router>
  );
}

export default App;
