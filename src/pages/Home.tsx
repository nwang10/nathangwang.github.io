import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Scene } from '../components/Scene';
import { Hero } from '../components/Hero';
import { Experience } from '../components/Experience';
import { Projects } from '../components/Projects';
import { Press } from '../components/Press';
import { Skills } from '../components/Skills';
import { Contact } from '../components/Contact';
import { ChatOrb } from '../components/ChatOrb';
import { ChatPanel } from '../components/ChatPanel';
import type { World } from '../scene/types';

export const Home: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [world, setWorld] = useState<World | null>(null);
  const [abducted, setAbducted] = useState(0);
  const { hash, key } = useLocation();

  // `key` changes on every click, so choosing the same section twice still scrolls.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <main id="top">
      <Scene onReady={setWorld} onAbduct={setAbducted} />
      <Hero ready={world !== null} abducted={abducted} onAbduct={() => world?.abduct()} />
      <Experience />
      <Projects />
      <Press />
      <Skills />
      <Contact />

      <ChatOrb onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </main>
  );
};
