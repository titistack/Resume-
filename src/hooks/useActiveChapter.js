import { useEffect, useState } from 'react';

/** Tracks which chapter is currently crossing the upper third of the viewport. */
export default function useActiveChapter(chapters) {
  const [active, setActive] = useState(chapters[0].id);

  useEffect(() => {
    let raf = 0;

    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.42;
      let current = chapters[0].id;
      let closest = -Infinity;
      for (const chapter of chapters) {
        const el = document.getElementById(chapter.target);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        // Document order is not the chapter order, so pick the section whose
        // top is the closest one above the reading line.
        if (top <= line && top > closest) {
          closest = top;
          current = chapter.id;
        }
      }
      setActive(current);
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [chapters]);

  return active;
}
