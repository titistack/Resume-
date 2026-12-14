import { useEffect, useRef } from 'react';
import { SCENES, SCENE_STILLS } from '../lib/scenes';
import useReducedMotion from '../hooks/useReducedMotion';
import CarVideoController from './CarVideoController';
import Reveal from './Reveal';
import { ArrowRight } from './icons';
import './ScrollExperience.css';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

function SceneBody({ scene, onNavigate }) {
  return (
    <>
      <p className="scene__kicker">{scene.kicker}</p>
      <h2 className="scene__title">{scene.title}</h2>
      <p className="scene__text">{scene.text}</p>

      {scene.details && (
        <ul className="scene__details">
          {scene.details.map((detail, index) => (
            <li key={detail}>
              <span className="scene__detail-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="scene__detail-label">{detail}</span>
            </li>
          ))}
        </ul>
      )}

      {scene.cta && (
        <button type="button" className="btn btn--light scene__cta" onClick={() => onNavigate('specs')}>
          Explore redline
          <ArrowRight />
        </button>
      )}
    </>
  );
}

function PinnedStory({ onNavigate }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const controllerRef = useRef(null);
  const sceneRefs = useRef([]);
  const counterRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const seg = 1 / SCENES.length;
    let raf = 0;
    let visible = true;
    let lastProgress = -1;

    const render = (progress) => {
      stage.style.setProperty('--p', progress.toFixed(4));
      stage.style.setProperty('--zoom', (1 + progress * 0.06).toFixed(4));

      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;

      const index = clamp(Math.floor(progress / seg), 0, SCENES.length - 1);
      const counter = counterRef.current;
      if (counter && counter.dataset.index !== String(index)) {
        counter.dataset.index = String(index);
        counter.textContent = String(index + 1).padStart(2, '0');
      }

      SCENES.forEach((scene, i) => {
        const el = sceneRefs.current[i];
        if (!el) return;
        const start = i * seg;
        const end = start + seg;
        // The outgoing scene clears right at the boundary while the incoming one
        // is already half way in, so a hand-off never leaves the stage empty.
        const fadeIn = i === 0 ? 1 : smoothstep(start - 0.04, start + 0.035, progress);
        const fadeOut = i === SCENES.length - 1 ? 1 : 1 - smoothstep(end - 0.05, end + 0.006, progress);
        const opacity = clamp(fadeIn * fadeOut, 0, 1);
        const center = start + seg / 2;
        const drift = clamp(((center - progress) / seg) * 30, -42, 42);

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${drift.toFixed(1)}px, 0)`;
        // Keep faded-out scenes out of the tab order and the a11y tree.
        el.style.visibility = opacity > 0.02 ? 'visible' : 'hidden';
        el.classList.toggle('is-active', opacity > 0.55);
      });

      controllerRef.current?.setProgress(progress);
    };

    const tick = () => {
      raf = 0;
      if (!visible) return;

      const distance = section.offsetHeight - window.innerHeight;
      const progress = distance > 0 ? clamp(-section.getBoundingClientRect().top / distance, 0, 1) : 0;

      if (progress !== lastProgress) {
        lastProgress = progress;
        render(progress);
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
      { rootMargin: '12% 0px 12% 0px' },
    );

    io.observe(section);
    render(0);
    start();

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="experience" className="experience" ref={sectionRef} aria-label="The REDLINE experience">
      <div className="experience__stage" ref={stageRef}>
        <div className="experience__media">
          <CarVideoController ref={controllerRef} poster="/media/poster.jpg" />
        </div>

        <div className="experience__scrim" aria-hidden="true" />
        <div className="experience__glow" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <div className="experience__scenes">
          {SCENES.map((scene, index) => (
            <article
              key={scene.id}
              className={`scene scene--${scene.align}`}
              ref={(el) => {
                sceneRefs.current[index] = el;
              }}
            >
              <div className="scene__inner">
                <SceneBody scene={scene} onNavigate={onNavigate} />
              </div>
            </article>
          ))}
        </div>

        <div className="experience__hud">
          <p className="experience__counter">
            <span className="experience__counter-kicker">Scene</span>
            <span className="experience__counter-num" ref={counterRef} data-index="0">
              01
            </span>
            <span className="experience__counter-total">/ {String(SCENES.length).padStart(2, '0')}</span>
          </p>

          <span className="experience__bar" aria-hidden="true">
            <i ref={barRef} />
          </span>

          <p className="experience__hint">Scroll to move the camera</p>
        </div>
      </div>
    </section>
  );
}

function StaticStory({ onNavigate }) {
  return (
    <section id="experience" className="story-static" aria-label="The REDLINE experience">
      <div className="shell">
        <Reveal className="story-static__head">
          <p className="kicker">The experience</p>
          <h2 className="h2">Five moments. One machine.</h2>
        </Reveal>

        {SCENES.map((scene, index) => (
          <Reveal as="article" className="story-static__item" key={scene.id}>
            <img
              className="story-static__img"
              src={SCENE_STILLS[index]}
              alt={`${scene.title} — REDLINE performance coupe`}
              loading="lazy"
            />
            <div className="story-static__body">
              <p className="kicker kicker--plain">{scene.kicker}</p>
              <h3 className="h3">{scene.title}</h3>
              <p className="lede">{scene.text}</p>
              {scene.details && (
                <ul className="story-static__details">
                  {scene.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
              {scene.cta && (
                <button type="button" className="btn btn--primary" onClick={() => onNavigate('specs')}>
                  Explore redline
                  <ArrowRight />
                </button>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function ScrollExperience({ onNavigate }) {
  const reducedMotion = useReducedMotion();
  return reducedMotion ? <StaticStory onNavigate={onNavigate} /> : <PinnedStory onNavigate={onNavigate} />;
}
