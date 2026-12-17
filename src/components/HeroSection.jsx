import { useEffect, useRef } from 'react';
import { createVideoScrubber } from '../lib/videoScrubber';
import useReducedMotion from '../hooks/useReducedMotion';
import './HeroSection.css';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * The hero is the uploaded film, nothing else: the section is taller than the
 * screen and the stage stays pinned while scroll progress seeks the footage,
 * so scrolling moves the shot instead of a text block.
 */
export default function HeroSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const barRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    video.pause();

    // Reduced motion: hold the opening frame, no scroll scrubbing.
    if (reducedMotion) return;

    const scrubber = createVideoScrubber(video);
    let raf = 0;
    let visible = true;
    let last = -1;

    const tick = () => {
      raf = 0;
      if (!visible) return;

      const distance = section.offsetHeight - window.innerHeight;
      const progress = distance > 0 ? clamp(-section.getBoundingClientRect().top / distance, 0, 1) : 0;

      // Offer the latest progress every frame: a seek that lands while the
      // scroll is still moving is picked up on the next frame, not dropped.
      scrubber.setTarget(progress);
      scrubber.update();

      if (progress !== last) {
        last = progress;
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: '10% 0px 10% 0px' },
    );

    io.observe(section);
    start();

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      scrubber.destroy();
    };
  }, [reducedMotion]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`hero${reducedMotion ? ' hero--static' : ''}`}
      aria-label="REDLINE — فیلم"
    >
      <h1 className="sr-only">REDLINE — فراتر از محدودیت</h1>

      <div className="hero__stage">
        <video
          ref={videoRef}
          className="hero__video"
          src="/media/hero.mp4"
          poster="/media/hero-poster.jpg"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="hero__scrim" aria-hidden="true" />

        <div className="hero__rail">
          <p className="hero__hint">
            <span className="hero__hint-line" aria-hidden="true">
              <i />
            </span>
            <span>برای حرکت فیلم اسکرول کنید</span>
          </p>

          <span className="hero__bar" aria-hidden="true">
            <i ref={barRef} />
          </span>
        </div>
      </div>
    </section>
  );
}
