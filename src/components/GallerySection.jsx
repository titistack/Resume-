import { useEffect, useState } from 'react';
import Reveal from './Reveal';
import { Close } from './icons';
import './GallerySection.css';

const SHOTS = [
  { src: '/media/scene-02.jpg', caption: 'The Reveal' },
  { src: '/media/scene-04.jpg', caption: 'The Details' },
  { src: '/media/scene-06.jpg', caption: 'The Power' },
  { src: '/media/scene-03.jpg', caption: 'The Design' },
  { src: '/media/scene-07.jpg', caption: 'The Final Reveal' },
  { src: '/media/poster.jpg', caption: 'Studio Light' },
];

export default function GallerySection() {
  const [openIndex, setOpenIndex] = useState(null);
  const open = openIndex !== null ? SHOTS[openIndex] : null;

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenIndex(null);
      if (event.key === 'ArrowRight') setOpenIndex((current) => (current + 1) % SHOTS.length);
      if (event.key === 'ArrowLeft') setOpenIndex((current) => (current - 1 + SHOTS.length) % SHOTS.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openIndex]);

  return (
    <section id="gallery" className="section section--soft gallery" aria-labelledby="gallery-title">
      <div className="shell">
        <div className="section-head">
          <Reveal className="section-head__meta">
            <p className="kicker">04 — Gallery</p>
            <h2 className="h2" id="gallery-title">
              In the
              <br />
              light
            </h2>
          </Reveal>

          <Reveal className="gallery__aside" delay={120}>
            <p className="lede">
              Every frame is taken from the same session with the car — no stand-ins, no borrowed
              angles.
            </p>
          </Reveal>
        </div>

        <div className="gallery__grid">
          {SHOTS.map((shot, index) => (
            <Reveal as="figure" className={`tile tile--${index + 1}`} key={shot.src} delay={index * 60}>
              <button
                type="button"
                className="tile__button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Enlarge image: ${shot.caption}`}
              >
                <img src={shot.src} alt={`${shot.caption} — REDLINE performance coupe`} loading="lazy" decoding="async" />
                <span className="tile__caption">
                  <span className="tile__num">{String(index + 1).padStart(2, '0')}</span>
                  {shot.caption}
                </span>
                <span className="tile__zoom" aria-hidden="true">
                  +
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {open && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={open.caption}
          onClick={() => setOpenIndex(null)}
        >
          <button
            type="button"
            className="lightbox__close"
            aria-label="Close image"
            onClick={() => setOpenIndex(null)}
          >
            <Close className="lightbox__close-icon" />
          </button>
          <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
            <img src={open.src} alt={`${open.caption} — REDLINE performance coupe`} />
            <figcaption>
              <span>{String(openIndex + 1).padStart(2, '0')}</span>
              {open.caption}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
