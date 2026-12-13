import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · AURA` : 'AURA — Modern Interiors in Soft Forms';
  }, [title]);
}
