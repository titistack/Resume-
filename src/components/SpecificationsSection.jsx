import Reveal from './Reveal';
import './SpecificationsSection.css';

const ICONS = {
  coupe: (
    <>
      <path d="M3 16.5h18" />
      <path d="M5.5 16.5 8 10.5l3.4-2h4.2l4.4 4.2.5 3.8" />
      <circle cx="8" cy="16.5" r="1.6" />
      <circle cx="17" cy="16.5" r="1.6" />
    </>
  ),
  paint: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
      <rect x="8.5" y="8.5" width="7" height="7" rx="1.5" />
      <path d="M4.5 9.5h4M15.5 14.5h4" />
    </>
  ),
  airflow: (
    <>
      <path d="M3 8.5h11.5a2.8 2.8 0 1 0-2.8-2.8" />
      <path d="M3 13h15a2.6 2.6 0 1 1-2.6 2.6" />
      <path d="M3 17.5h7" />
    </>
  ),
  wheel: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 4v5.6M12 14.4V20M4 12h5.6M14.4 12H20" />
    </>
  ),
  light: (
    <>
      <circle cx="8" cy="12" r="3.6" />
      <path d="M12.5 9.5 21 6M12.5 12H21M12.5 14.5 21 18" />
    </>
  ),
  panel: (
    <>
      <path d="M4 9.5 12 5l8 4.5-8 4.5-8-4.5Z" />
      <path d="m4 14 8 4.5 8-4.5" />
      <path d="M12 14v4.5" />
    </>
  ),
};

const SPECS = [
  { label: 'Vehicle type', value: 'Performance Coupe', icon: 'coupe' },
  { label: 'Exterior', value: 'Metallic Ruby Red', icon: 'paint' },
  { label: 'Design', value: 'Aerodynamic Sports Design', icon: 'airflow' },
  { label: 'Wheels', value: 'Multi-Spoke Alloy', icon: 'wheel' },
  { label: 'Lighting', value: 'LED Headlights', icon: 'light' },
  { label: 'Body', value: 'Carbon Fiber Details', icon: 'panel' },
];

export default function SpecificationsSection() {
  return (
    <section id="specs" className="section specs" aria-labelledby="specs-title">
      <div className="shell">
        <div className="section-head">
          <Reveal className="section-head__meta">
            <p className="kicker">03 — Specifications</p>
            <h2 className="h2" id="specs-title">
              Engineered
              <br />
              presence
            </h2>
          </Reveal>

          <Reveal className="specs__aside" delay={120}>
            <p className="lede">
              No invented numbers. Only the characteristics you can see in the metal — the visual
              signature of the REDLINE performance coupe.
            </p>
          </Reveal>
        </div>

        <ul className="specs__grid">
          {SPECS.map((spec, index) => (
            <Reveal as="li" className="spec" key={spec.label} delay={index * 70}>
              <span className="spec__index">{String(index + 1).padStart(2, '0')}</span>
              <svg className="spec__icon" viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[spec.icon]}
              </svg>
              <span className="spec__label">{spec.label}</span>
              <span className="spec__value">{spec.value}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
