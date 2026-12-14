import Reveal from './Reveal';
import { ArrowRight } from './icons';
import './FinalCTA.css';

export default function FinalCTA({ onNavigate }) {
  return (
    <section id="contact" className="cta" aria-labelledby="cta-title">
      <div className="cta__bg" aria-hidden="true">
        <img src="/media/scene-06.jpg" alt="" loading="lazy" decoding="async" />
      </div>
      <div className="cta__glow" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <div className="cta__inner shell">
        <Reveal>
          <p className="kicker kicker--plain">05 — Contact</p>
        </Reveal>
        <Reveal delay={90}>
          <h2 className="cta__title" id="cta-title">
            Ready to
            <br />
            cross the line?
          </h2>
        </Reveal>
        <Reveal delay={170}>
          <p className="lede cta__lede">Experience the extraordinary.</p>
        </Reveal>
        <Reveal delay={240}>
          <button type="button" className="btn btn--primary" onClick={() => onNavigate('experience')}>
            Explore redline
            <ArrowRight />
          </button>
        </Reveal>
      </div>

      <p className="cta__meta shell">Private viewings by invitation</p>
    </section>
  );
}
