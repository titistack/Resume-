import { useState } from 'react';
import { Icon } from './icons.jsx';

export default function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`accordion ${open ? 'is-open' : ''}`}>
      <button type="button" className="accordion__head" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {title}
        <Icon.ChevronDown />
      </button>
      <div className="accordion__body">
        <div className="accordion__inner">{children}</div>
      </div>
    </div>
  );
}
