import { useEffect, useState } from 'react';
import Reveal from './Reveal';
import { Close } from './icons';
import './GallerySection.css';

const SHOTS = [
  { src: '/media/scene-02.jpg', caption: 'رونمایی' },
  { src: '/media/scene-04.jpg', caption: 'جزئیات' },
  { src: '/media/scene-06.jpg', caption: 'قدرت' },
  { src: '/media/scene-03.jpg', caption: 'طراحی' },
  { src: '/media/scene-07.jpg', caption: 'رونمایی نهایی' },
  { src: '/media/poster.jpg', caption: 'نور استودیو' },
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
            <p className="kicker">۰۴ — گالری</p>
            <h2 className="h2" id="gallery-title">
              در
              <br />
              نور
            </h2>
          </Reveal>

          <Reveal className="gallery__aside" delay={120}>
            <p className="lede">
              هر فریم از همان سشن با خودرو گرفته شده است — بدون جایگزین، بدون زاویهٔ امانتی.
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
                aria-label={`بزرگ کردن تصویر: ${shot.caption}`}
              >
                <img src={shot.src} alt={`${shot.caption} — کوپهٔ پرفورمنس REDLINE`} loading="lazy" decoding="async" />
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
            aria-label="بستن تصویر"
            onClick={() => setOpenIndex(null)}
          >
            <Close className="lightbox__close-icon" />
          </button>
          <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
            <img src={open.src} alt={`${open.caption} — کوپهٔ پرفورمنس REDLINE`} />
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
