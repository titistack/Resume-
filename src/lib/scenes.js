/**
 * The scroll story. Each scene owns an equal slice of the pinned section's
 * scroll range, and the matching slice of the footage.
 */
export const SCENES = [
  {
    id: 'reveal',
    kicker: 'Scene 01 — The Reveal',
    title: 'A New Era of Performance',
    text: 'Designed to command attention.',
    align: 'left',
  },
  {
    id: 'design',
    kicker: 'Scene 02 — The Design',
    title: 'Sculpted to Perfection',
    text: 'Every curve has a purpose.',
    align: 'right',
  },
  {
    id: 'details',
    kicker: 'Scene 03 — The Details',
    title: 'Engineered Without Compromise',
    text: 'Precision meets performance.',
    align: 'wide',
    details: ['Aerodynamic body', 'Precision headlights', 'Multi-spoke alloy wheels', 'Carbon fiber details'],
  },
  {
    id: 'power',
    kicker: 'Scene 04 — The Power',
    title: 'Built to Perform',
    text: "Performance is not just a number. It's a feeling.",
    align: 'left',
  },
  {
    id: 'final',
    kicker: 'Scene 05 — The Final Reveal',
    title: 'Beyond the Limit',
    text: 'The road is only the beginning.',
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
