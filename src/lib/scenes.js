/**
 * The scroll story. Each scene owns an equal slice of the pinned section's
 * scroll range, and the matching slice of the footage.
 */
export const SCENES = [
  {
    id: 'reveal',
    kicker: 'صحنه ۰۱ — رونمایی',
    title: 'عصری تازه از عملکرد',
    text: 'طراحی شده تا نگاه‌ها را از آنِ خود کند.',
    align: 'left',
  },
  {
    id: 'design',
    kicker: 'صحنه ۰۲ — طراحی',
    title: 'مجسمه‌ای بی‌نقص',
    text: 'هر منحنی، هدفی دارد.',
    align: 'right',
  },
  {
    id: 'details',
    kicker: 'صحنه ۰۳ — جزئیات',
    title: 'مهندسی بدون سازش',
    text: 'دقت، در اوج عملکرد.',
    align: 'wide',
    details: ['بدنهٔ آیرودینامیک', 'چراغ‌های دقیق', 'رینگ آلیاژی چندپره', 'جزئیات فیبر کربن'],
  },
  {
    id: 'power',
    kicker: 'صحنه ۰۴ — قدرت',
    title: 'ساخته‌شده برای عملکرد',
    text: 'عملکرد فقط یک عدد نیست؛ یک حس است.',
    align: 'left',
  },
  {
    id: 'final',
    kicker: 'صحنه ۰۵ — رونمایی نهایی',
    title: 'فراتر از محدودیت',
    text: 'جاده، تنها آغاز راه است.',
    align: 'center',
    cta: true,
  },
];

/** Still frames used by the reduced-motion, no-video fallback. */
export const SCENE_STILLS = [
  '/media/poster.jpg',
  '/media/scene-03.jpg',
  '/media/scene-04.jpg',
  '/media/scene-06.jpg',
  '/media/scene-07.jpg',
];
