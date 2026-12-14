import { useEffect, useRef } from 'react';
import Reveal from './Reveal';
import './AboutSection.css';

const PILLARS = [
  { title: 'Design', text: 'Form drawn from motion.' },
  { title: 'Engineering', text: 'Precision in every surface.' },
  { title: 'Emotion', text: 'The part you feel first.' },
];

export default function AboutSection() {
  const mediaRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      const media = mediaRef.current;
      if (!section || !media) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const offset = (rect.top + rect.height / 2 - vh / 2) / vh;
      media.style.transform = `translate3d(0, ${(-offset * 26).toFixed(1)}px, 0)`;
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  return (
    <section id="about" className="section about" ref={sectionRef} aria-labelledby="about-title">
      <div className="shell">
        <div className="about__grid">
          <div className="about__copy">
            <Reveal>
              <p className="kicker">02 — About</p>
            </Reveal>
            <Reveal delay={90}>
              <h2 className="h2 about__title" id="about-title">
                More than
                <br />
                a machine.
              </h2>
            </Reveal>
            <Reveal delay={170}>
              <p className="lede about__lede">
                REDLINE represents the perfect balance between design, engineering and emotion.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <p className="about__body">
                Every surface is drawn for motion and resolved until nothing is left to remove. This
                is not a study in excess — it is a study in intent.
              </p>
            </Reveal>
          </div>

          <Reveal className="about__media" delay={140}>
            <div className="about__frame">
              <img
                ref={mediaRef}
                src="/media/scene-05.jpg"
                alt="REDLINE performance coupe lit in a dark studio"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className="about__caption">
              <span>Studio</span>
              Full profile, single light source
            </p>
          </Reveal>
        </div>

        <ul className="about__pillars">
          {PILLARS.map((pillar, index) => (
            <Reveal as="li" className="pillar" key={pillar.title} delay={index * 90}>
              <span className="pillar__index">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="pillar__title">{pillar.title}</h3>
              <p className="pillar__text">{pillar.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
