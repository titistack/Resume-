import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import MenuOverlay from './components/MenuOverlay';
import SectionRail from './components/SectionRail';
import HeroSection from './components/HeroSection';
import ScrollExperience from './components/ScrollExperience';
import SpecificationsSection from './components/SpecificationsSection';
import GallerySection from './components/GallerySection';
import AboutSection from './components/AboutSection';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';
import useActiveChapter from './hooks/useActiveChapter';
import { CHAPTERS } from './lib/nav';
import './App.css';

export default function App() {
  const [soundOn, setSoundOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeChapter = useActiveChapter(CHAPTERS);

  useEffect(() => {
    document.body.classList.toggle('is-locked', menuOpen);
    return () => document.body.classList.remove('is-locked');
  }, [menuOpen]);

  const navigate = useCallback((id) => {
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }, []);

  const toggleSound = useCallback(() => setSoundOn((value) => !value), []);

  return (
    <>
      <a
        className="skip-link"
        href="#experience"
        onClick={(event) => {
          event.preventDefault();
          navigate('experience');
        }}
      >
        Skip to content
      </a>

      <Header
        soundOn={soundOn}
        onToggleSound={toggleSound}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen((open) => !open)}
        onNavigate={navigate}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={navigate}
        soundOn={soundOn}
        onToggleSound={toggleSound}
      />

      <SectionRail active={activeChapter} onNavigate={navigate} />

      <main>
        <HeroSection soundOn={soundOn} activeChapter={activeChapter} onNavigate={navigate} />
        <ScrollExperience onNavigate={navigate} />
        <SpecificationsSection />
        <GallerySection />
        <AboutSection />
        <FinalCTA onNavigate={navigate} />
      </main>

      <Footer onNavigate={navigate} />
    </>
  );
}
