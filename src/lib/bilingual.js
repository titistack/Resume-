/** Bilingual value helper: b('فارسی', 'English') */
export const b = (fa, en) => ({ fa, en });

/** Pick the current language from a bilingual value, or return the value as-is. */
export function pick(value, lang) {
  if (value && typeof value === 'object' && ('fa' in value || 'en' in value)) {
    return value[lang] ?? value.en ?? value.fa ?? '';
  }
  return value;
}
