import { CHAPTERS } from '../lib/nav';
import './SectionRail.css';

export default function SectionRail({ active, onNavigate }) {
  return (
    <aside className="rail" aria-label="Chapter navigation">
      <span className="rail__track" aria-hidden="true" />
      <ul>
        {CHAPTERS.map((chapter) => {
          const isActive = active === chapter.id;
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className={`rail__item${isActive ? ' is-active' : ''}`}
                onClick={() => onNavigate(chapter.target)}
                aria-label={`Go to ${chapter.label}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="rail__tick" aria-hidden="true" />
                <span className="rail__num">{chapter.index}</span>
                <span className="rail__label">{chapter.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
