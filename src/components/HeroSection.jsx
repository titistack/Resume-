import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../lib/nav';
import { ArrowRight } from './icons';
import './HeroSection.css';

export default function HeroSection({ soundOn, activeChapter, onNavigate }) {
  const videoRef = useRef(null);
  const mediaRef = useRef(null);
  const contentRef = useRef(null);
  const bottomRef = useRef(null);

  const activeIndex = Math.max(
    CHAPTERS.findIndex((chapter) => chapter.id === activeChapter) + 1,
    1,
  );

  // Sound follows the header toggle; the video is muted for autoplay otherwise.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !soundOn;
    if (soundOn) video.play().catch(() => {});
  }, [soundOn]);

  // Pause the ambient loop while the hero is off screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  // Subtle parallax: the footage drifts and the copy recedes as you leave.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (y > vh * 1.2) return;
      if (mediaRef.current) {
        mediaRef.current.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0) scale(${(1 + y / vh * 0.06).toFixed(3)})`;
      }
      if (contentRef.current) {
        const fade = Math.max(0, 1 - y / (vh * 0.62));
        contentRef.current.style.opacity = fade.toFixed(3);
        contentRef.current.style.transform = `translate3d(0, ${(-y * 0.05).toFixed(1)}px, 0)`;
      }
      if (bottomRef.current) bottomRef.current.style.opacity = Math.max(0, 1 - y / (vh * 0.35)).toFixed(3);
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', request, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
    };
  }, []);

  return (
    <section id="home" className="hero" aria-label="REDLINE — Beyond the limit">
      <div className="hero__media">
        <div className="hero__footage" ref={mediaRef}>
          <video
            ref={videoRef}
            className="hero__video"
            src="/media/redline.mp4"
            poster="/media/poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
      </div>

      <div className="hero__content shell" ref={contentRef}>
        <p className="hero__eyebrow">
          <span className="hero__eyebrow-dot" aria-hidden="true" />
          Experience the power
        </p>

        <h1 className="hero__title">
          <span className="hero__line">Beyond</span>
          <span className="hero__line hero__line--offset">
            The <em>Limit</em>
          </span>
        </h1>

        <p className="hero__sub">Discover the art of performance.</p>

        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={() => onNavigate('experience')}>
            Explore the car
            <ArrowRight />
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onNavigate('about')}>
            Discover more
            <ArrowRight />
          </button>
        </div>
      </div>

      <div className="hero__bottom shell" ref={bottomRef}>
        <button type="button" className="hero__scroll" onClick={() => onNavigate('experience')}>
          <span className="hero__scroll-line" aria-hidden="true">
            <i />
          </span>
          <span>Scroll to explore</span>
        </button>

        <div className="hero__progress" aria-hidden="true">
          <span className="hero__count">
            <b>{String(activeIndex).padStart(2, '0')}</b>
            <span>/ {String(CHAPTERS.length).padStart(2, '0')}</span>
          </span>
          <span className="hero__bar">
            <i style={{ transform: `scaleX(${activeIndex / CHAPTERS.length})` }} />
          </span>
        </div>

        <p className="hero__stamp">Redline — MMXXVI</p>
      </div>
    </section>
  );
}
