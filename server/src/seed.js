import { query } from './db.js';
import { hashPassword } from './auth.js';

const CATEGORIES = [
  { slug: 'sofas', name: 'Sofas', subtitle: 'Deep seats, soft lines', image: '/images/products/nordic-sofa.jpg', accent: 'sand', sort: 1 },
  { slug: 'chairs', name: 'Chairs', subtitle: 'Sculpted comfort', image: '/images/products/aura-chair.jpg', accent: 'blue', sort: 2 },
  { slug: 'poufs', name: 'Poufs', subtitle: 'Playful volume', image: '/images/products/soft-pouf.jpg', accent: 'lavender', sort: 3 },
  { slug: 'decor', name: 'Decor', subtitle: 'Quiet finishing touches', image: '/images/products/terra-vase.jpg', accent: 'sage', sort: 4 },
];

const COLOR = {
  lilac: '#D9CFE8',
  cream: '#EFE7DC',
  sage: '#CBD6C0',
  sand: '#E3D5C6',
  fog: '#D8DDE3',
  clay: '#D9B9A8',
  blue: '#C7DCE6',
  ivory: '#F2EFE9',
  oat: '#E6DCCB',
  blush: '#EECFD4',
  oak: '#D6B48A',
  terracotta: '#C98873',
  black: '#26262A',
  graphite: '#5A5A60',
};

const swatch = (name, hex) => ({ name, hex: COLOR[hex] || hex });

const MATERIAL = {
  boucle: '/images/texture-boucle.jpg',
  oak: '/images/lifestyle/wooden-decor.jpg',
};

const PRODUCTS = [
  {
    slug: 'cloud-chair',
    name: 'Cloud Chair',
    category: 'chairs',
    price: 240,
    comparePrice: 290,
    shortDescription: 'A rounded bouclé lounge chair that seems to float above its base.',
    description:
      'The Cloud Chair is our softest silhouette. Hand-upholstered in a dense Italian bouclé, its rounded shell wraps around you while the recessed base lets the form float. It is the piece that turns a corner of a room into a place to stay.',
    image: '/images/products/cloud-chair.jpg',
    images: ['/images/products/cloud-chair.jpg', '/images/lifestyle/editorial-living.jpg', MATERIAL.boucle],
    colors: [swatch('Lilac', 'lilac'), swatch('Cream', 'cream'), swatch('Sage', 'sage')],
    stock: 12,
    badge: 'Bestseller',
    isNew: false,
    isBestseller: true,
    popularity: 98,
    dimensions: 'W 86 × D 82 × H 72 cm · Seat height 42 cm',
    materials: 'Italian bouclé (72% wool, 28% polyamide), beech frame, high-resilience foam',
    specs: [
      ['Frame', 'FSC-certified beech and plywood'],
      ['Filling', 'High-resilience foam, feather-blend top layer'],
      ['Upholstery', 'Removable bouclé cover, dry clean'],
      ['Origin', 'Made in Portugal'],
    ],
  },
  {
    slug: 'nordic-sofa',
    name: 'Nordic Sofa',
    category: 'sofas',
    price: 540,
    comparePrice: null,
    shortDescription: 'A low three-seat sofa in washed linen with a slim oak frame.',
    description:
      'Built for long afternoons, the Nordic Sofa keeps its proportions low and generous. The washed linen cover softens with every year, and the slim oak legs lift the whole volume off the floor so light can pass underneath.',
    image: '/images/products/nordic-sofa.jpg',
    images: ['/images/products/nordic-sofa.jpg', '/images/lifestyle/beige-sofa.jpg', MATERIAL.oak],
    colors: [swatch('Sand', 'sand'), swatch('Fog', 'fog'), swatch('Clay', 'clay')],
    stock: 6,
    badge: 'Bestseller',
    isNew: false,
    isBestseller: true,
    popularity: 95,
    dimensions: 'W 214 × D 92 × H 74 cm · Seat height 40 cm',
    materials: 'Washed linen (100% European flax), solid oak legs, cold-cured foam',
    specs: [
      ['Seats', 'Three, with removable covers'],
      ['Frame', 'Kiln-dried hardwood, corner-blocked'],
      ['Cushions', 'Feather and foam blend, reversible'],
      ['Origin', 'Made in Lithuania'],
    ],
  },
  {
    slug: 'soft-pouf',
    name: 'Soft Pouf',
    category: 'poufs',
    price: 180,
    comparePrice: 210,
    shortDescription: 'A velvet drum pouf that works as seat, side table or footrest.',
    description:
      'A single seam, a perfect drum. The Soft Pouf is dense enough to sit on and soft enough to rest your feet on. We finish it in a short-pile velvet that catches light like a watercolour wash.',
    image: '/images/products/soft-pouf.jpg',
    images: ['/images/products/soft-pouf.jpg', '/images/lifestyle/bright-living.jpg', MATERIAL.boucle],
    colors: [swatch('Lilac', 'lilac'), swatch('Sand', 'sand'), swatch('Blush', 'blush')],
    stock: 24,
    badge: null,
    isNew: false,
    isBestseller: true,
    popularity: 92,
    dimensions: 'Ø 52 × H 38 cm',
    materials: 'Cotton-blend velvet, moulded foam core',
    specs: [
      ['Filling', 'Single moulded foam core'],
      ['Cover', 'Short-pile velvet, hidden zip'],
      ['Weight', '6.4 kg'],
      ['Origin', 'Made in Portugal'],
    ],
  },
  {
    slug: 'aura-chair',
    name: 'Aura Chair',
    category: 'chairs',
    price: 310,
    comparePrice: null,
    shortDescription: 'A moulded shell chair with a quiet, powder-blue finish.',
    description:
      'The Aura Chair is a study in one continuous line. The shell is pressed in a single mould, then finished in a soft matte powder blue. Thin tubular legs keep the profile almost weightless.',
    image: '/images/products/aura-chair.jpg',
    images: ['/images/products/aura-chair.jpg', '/images/lifestyle/minimal-living.jpg', MATERIAL.oak],
    colors: [swatch('Powder Blue', 'blue'), swatch('Ivory', 'ivory')],
    stock: 9,
    badge: 'Bestseller',
    isNew: false,
    isBestseller: true,
    popularity: 90,
    dimensions: 'W 48 × D 52 × H 80 cm · Seat height 45 cm',
    materials: 'Pressed ash veneer shell, powder-coated steel legs',
    specs: [
      ['Shell', 'Pressed ash veneer, matte lacquer'],
      ['Legs', 'Powder-coated steel, felt glides'],
      ['Stacking', 'Stacks up to four'],
      ['Origin', 'Made in Denmark'],
    ],
  },
  {
    slug: 'lumen-armchair',
    name: 'Lumen Armchair',
    category: 'chairs',
    price: 460,
    comparePrice: null,
    shortDescription: 'A cream bouclé armchair with a curved back and oak feet.',
    description:
      'Lumen is the chair for reading. The back curves a little further than you expect, the seat is a little deeper, and the whole form is covered in a cream bouclé that keeps the room warm even in winter light.',
    image: '/images/products/lumen-armchair.jpg',
    images: ['/images/products/lumen-armchair.jpg', '/images/lifestyle/japandi.jpg', MATERIAL.boucle],
    colors: [swatch('Cream', 'cream'), swatch('Sand', 'sand')],
    stock: 5,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 84,
    dimensions: 'W 78 × D 80 × H 74 cm · Seat height 43 cm',
    materials: 'Bouclé (68% wool, 32% recycled polyester), solid oak base',
    specs: [
      ['Frame', 'Solid oak, hand-finished'],
      ['Filling', 'Pocket springs and foam'],
      ['Upholstery', 'Removable cover'],
      ['Origin', 'Made in Portugal'],
    ],
  },
  {
    slug: 'vela-lounge-chair',
    name: 'Vela Lounge Chair',
    category: 'chairs',
    price: 520,
    comparePrice: 590,
    shortDescription: 'A sage-green lounge chair with a wide, sculptural shell.',
    description:
      'Vela takes its name from the sail-like sweep of its back. Upholstered in a tight sage weave on a light oak base, it is generous enough for two to share a conversation across.',
    image: '/images/products/vela-lounge-chair.jpg',
    images: ['/images/products/vela-lounge-chair.jpg', '/images/lifestyle/scandi-sunlit.jpg', MATERIAL.oak],
    colors: [swatch('Sage', 'sage'), swatch('Cream', 'cream')],
    stock: 4,
    badge: 'New',
    isNew: true,
    isBestseller: false,
    popularity: 80,
    dimensions: 'W 92 × D 88 × H 76 cm · Seat height 41 cm',
    materials: 'Wool-blend weave, solid oak base',
    specs: [
      ['Frame', 'Solid oak and steel reinforcement'],
      ['Filling', 'High-resilience foam'],
      ['Upholstery', 'Wool-blend weave, 40,000 Martindale'],
      ['Origin', 'Made in Spain'],
    ],
  },
  {
    slug: 'cove-ottoman',
    name: 'Cove Ottoman',
    category: 'poufs',
    price: 220,
    comparePrice: null,
    shortDescription: 'A cream bouclé ottoman on a low oak base.',
    description:
      'Cove is the quiet centre of a seating group. Its drum shape is upholstered in the same bouclé as our Cloud Chair, so pieces from different rooms still feel related.',
    image: '/images/products/cove-ottoman.jpg',
    images: ['/images/products/cove-ottoman.jpg', '/images/lifestyle/beige-room.jpg', MATERIAL.boucle],
    colors: [swatch('Cream', 'cream'), swatch('Clay', 'clay')],
    stock: 15,
    badge: 'New',
    isNew: true,
    isBestseller: false,
    popularity: 70,
    dimensions: 'Ø 68 × H 36 cm',
    materials: 'Bouclé upholstery, solid oak base ring',
    specs: [
      ['Filling', 'Moulded foam, medium density'],
      ['Base', 'Solid oak, felt glides'],
      ['Weight', '11.2 kg'],
      ['Origin', 'Made in Portugal'],
    ],
  },
  {
    slug: 'mellow-daybed',
    name: 'Mellow Daybed',
    category: 'sofas',
    price: 780,
    comparePrice: null,
    shortDescription: 'An off-white linen daybed for the room that does everything.',
    description:
      'Part sofa, part guest bed, entirely calm. Mellow is built on a slim frame with two loose cushions, so it reads as seating in the day and as a bed when the evening runs long.',
    image: '/images/products/mellow-daybed.jpg',
    images: ['/images/products/mellow-daybed.jpg', '/images/lifestyle/bright-living.jpg', MATERIAL.oak],
    colors: [swatch('Ivory', 'ivory'), swatch('Fog', 'fog')],
    stock: 3,
    badge: 'New',
    isNew: true,
    isBestseller: false,
    popularity: 65,
    dimensions: 'W 196 × D 86 × H 68 cm · Sleeps one',
    materials: 'Washed linen, solid beech frame, feather-blend cushions',
    specs: [
      ['Frame', 'Solid beech, tapered legs'],
      ['Cushions', 'Two loose back cushions included'],
      ['Cover', 'Removable, machine washable at 30°'],
      ['Origin', 'Made in Lithuania'],
    ],
  },
  {
    slug: 'orbit-side-table',
    name: 'Orbit Side Table',
    category: 'decor',
    price: 190,
    comparePrice: null,
    shortDescription: 'A round oak side table on a sculptural pedestal base.',
    description:
      'Orbit is turned from a single block of oak. The pedestal narrows at the waist so the tabletop appears to hover — a small gesture that makes a room feel considered.',
    image: '/images/products/orbit-table.jpg',
    images: ['/images/products/orbit-table.jpg', '/images/lifestyle/wooden-decor.jpg', MATERIAL.oak],
    colors: [swatch('Oak', 'oak')],
    stock: 20,
    badge: 'New',
    isNew: true,
    isBestseller: false,
    popularity: 60,
    dimensions: 'Ø 42 × H 46 cm',
    materials: 'Solid European oak, natural oil finish',
    specs: [
      ['Material', 'Solid oak, FSC-certified'],
      ['Finish', 'Hardwax oil, matte'],
      ['Care', 'Wipe with a damp cloth'],
      ['Origin', 'Made in Poland'],
    ],
  },
  {
    slug: 'terra-vase',
    name: 'Terra Vase',
    category: 'decor',
    price: 85,
    comparePrice: 105,
    shortDescription: 'A tall ivory ceramic vase with a soft, hand-thrown profile.',
    description:
      'Thrown by hand in small batches, each Terra Vase carries tiny variations in its glaze. Fill it with pampas, branches, or nothing at all.',
    image: '/images/products/terra-vase.jpg',
    images: ['/images/products/terra-vase.jpg', '/images/lifestyle/table-plant.jpg', MATERIAL.oak],
    colors: [swatch('Ivory', 'ivory'), swatch('Terracotta', 'terracotta')],
    stock: 30,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 55,
    dimensions: 'Ø 16 × H 34 cm',
    materials: 'Hand-thrown stoneware, matte glaze',
    specs: [
      ['Material', 'Stoneware'],
      ['Finish', 'Matte reactive glaze'],
      ['Watertight', 'Yes, sealed interior'],
      ['Origin', 'Made in Portugal'],
    ],
  },
  {
    slug: 'linen-cushion-set',
    name: 'Linen Cushion Set',
    category: 'decor',
    price: 65,
    comparePrice: null,
    shortDescription: 'Three stonewashed linen cushions in oat, blush and sand.',
    description:
      'The fastest way to change a sofa. Our cushion set layers three tones of the same stonewashed linen, with feather inners that keep their shape.',
    image: '/images/products/linen-cushions.jpg',
    images: ['/images/products/linen-cushions.jpg', '/images/lifestyle/beige-sofa.jpg', MATERIAL.boucle],
    colors: [swatch('Oat', 'oat'), swatch('Blush', 'blush')],
    stock: 40,
    badge: 'New',
    isNew: true,
    isBestseller: false,
    popularity: 50,
    dimensions: '50 × 50 cm · Set of three',
    materials: 'Stonewashed linen, feather inners',
    specs: [
      ['Set', 'Three covers with inners'],
      ['Cover', '100% linen, removable'],
      ['Care', 'Machine wash at 30°, line dry'],
      ['Origin', 'Made in Lithuania'],
    ],
  },
  {
    slug: 'halo-floor-lamp',
    name: 'Halo Floor Lamp',
    category: 'decor',
    price: 340,
    comparePrice: null,
    shortDescription: 'A slim arc lamp with a linen shade and warm diffused light.',
    description:
      'Halo leans over a reading chair without taking floor space. The linen shade diffuses a warm 2700K light and the dimmer is set into the stem at hand height.',
    image: '/images/products/halo-lamp.jpg',
    images: ['/images/products/halo-lamp.jpg', '/images/lifestyle/editorial-living.jpg', MATERIAL.oak],
    colors: [swatch('Black', 'black'), swatch('Sand', 'sand')],
    stock: 7,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 45,
    dimensions: 'H 168 × Reach 92 cm · Shade Ø 40 cm',
    materials: 'Powder-coated steel, linen shade, marble base',
    specs: [
      ['Light', 'E27, max 12W LED, 2700K included'],
      ['Dimmer', 'Inline rotary dimmer'],
      ['Cable', '2.4 m braided, fabric covered'],
      ['Origin', 'Made in Italy'],
    ],
  },
];

const POSTS = [
  {
    slug: 'minimalist-living',
    title: 'The quiet architecture of less',
    category: 'Minimalist Living',
    excerpt: 'Why removing furniture is the fastest way to make a room feel finished.',
    image: '/images/lifestyle/minimal-living.jpg',
    publishedAt: '2026-11-18',
    body: `Minimalism is often mistaken for emptiness. In practice it is a form of editing: keeping the pieces that do several jobs, and letting the space between them do the rest.

Start with the floor. A room with visible floor area reads as larger and calmer, which is why low, leggy furniture works so well in apartments with modest dimensions. The Nordic Sofa is built on this principle — a slim oak frame, a low seat, and nothing underneath to interrupt the line.

Then look at surfaces. Every horizontal surface collects objects, so give yourself fewer of them. One generous side table beats three small ones, and a single vase on a long console will always read better than a cluster.

Finally, decide what the room is for. A living room that is also an office, a dining room and a gym will never feel quiet. Minimalism is mostly a decision about priorities, made visible.`,
  },
  {
    slug: 'scandinavian-furniture',
    title: 'Why soft forms endure',
    category: 'Scandinavian Furniture',
    excerpt: 'The northern tradition of rounded, generous furniture — and why it still works.',
    image: '/images/lifestyle/scandi-sunlit.jpg',
    publishedAt: '2026-11-04',
    body: `Scandinavian furniture has always been shaped by light. In a place where daylight is scarce for half the year, furniture that reflects and softens light becomes a practical necessity, not a decorative choice.

That is why the silhouette is rounded. A curved back catches light along its edge; a sharp corner loses it. It is also why the palette stays pale: oak, wool, linen and bouclé all hold light rather than absorbing it.

The other half of the tradition is honesty about materials. A chair should look like what it is made of. Our Cloud Chair shows its bouclé, its seams and its weight — nothing is hidden behind a veneer.

This is also why these pieces age well. Soft forms and natural materials do not date the way trends do; they simply gather a little more character each year.`,
  },
  {
    slug: 'interior-design-trends-2026',
    title: 'The return of tactile calm',
    category: 'Interior Design Trends',
    excerpt: 'Five directions shaping interiors in 2026, from bouclé to low-saturation colour.',
    image: '/images/lifestyle/beige-room.jpg',
    publishedAt: '2026-10-22',
    body: `After several seasons of maximalism, interiors are moving back towards quiet — but a tactile kind of quiet. Here is what we are seeing in the studio.

**Texture over pattern.** Instead of printed motifs, rooms are being layered with bouclé, linen, wool and stone. The interest comes from surface, not from colour.

**Low-saturation colour.** Lavender, sage, powder blue and warm sand are replacing pure white as the neutral base. They read as calm but keep a room from feeling clinical.

**Furniture that floats.** Recessed bases and slim legs keep floor area visible, which makes smaller rooms feel generous.

**One statement object.** A single sculptural chair or lamp does more work than a room full of accents.

**Repair over replace.** Buyers are asking where things are made and whether covers can be replaced. Longevity has become a design feature.`,
  },
  {
    slug: 'choosing-the-right-furniture',
    title: 'A guide to scale, proportion and light',
    category: 'Choosing the Right Furniture',
    excerpt: 'How to measure a room properly before you fall in love with a chair.',
    image: '/images/lifestyle/japandi.jpg',
    publishedAt: '2026-10-09',
    body: `The most common furnishing mistake is not a matter of taste — it is a matter of scale. A beautiful chair in the wrong size will never feel right.

Measure the room, then measure the walkway. You want at least 80 cm of clear space between the sofa and the coffee table, and 90 cm for a main circulation route. Tape the footprint on the floor with painter's tape before you order; it is surprisingly clarifying.

Next, look at height. A low sofa opens up a room, but it needs a lower coffee table to match. If your ceiling is under 2.4 m, avoid tall shelving and choose lamps that arc rather than stand.

Finally, follow the light. Place the largest piece where daylight lands, and keep the darker corners for storage. A room arranged around light will always feel more considered than one arranged around a wall.`,
  },
  {
    slug: 'creating-comfortable-spaces',
    title: 'Layering texture without clutter',
    category: 'Creating Comfortable Spaces',
    excerpt: 'A simple three-layer method for rooms that feel warm but stay calm.',
    image: '/images/lifestyle/bright-living.jpg',
    publishedAt: '2026-09-27',
    body: `Comfort is mostly a matter of layers. We use a simple three-layer method in every project.

The first layer is structure: the sofa, the chair, the table. Keep this layer minimal and generous — one strong piece rather than several small ones.

The second layer is softness: cushions, a throw, a rug. This is where you can introduce colour, but keep it to two tones from the same family. A linen cushion set in oat and blush will do more than five mismatched pillows.

The third layer is life: books, a vase, a candle, the things you actually use. This layer should be allowed to change, because it is the layer that makes a room yours.

If a room feels unfinished, it usually needs more of the second layer. If it feels busy, it has too much of the third.`,
  },
];

const REVIEWS = {
  'cloud-chair': [
    ['Mara L.', 5, 'Softer than expected and the lilac is exactly as photographed. It has become my reading chair.'],
    ['Jonas R.', 4, 'Beautiful piece. Delivery took a little longer than estimated but the quality is excellent.'],
    ['Priya S.', 5, 'The bouclé is dense and holds its shape. Guests always ask about it.'],
  ],
  'nordic-sofa': [
    ['Elena M.', 5, 'Low, deep and very comfortable. Fits a small living room without dominating it.'],
    ['Tom H.', 4, 'Linen creases a little, but that is part of the look. Very well built.'],
  ],
  'soft-pouf': [
    ['Ana P.', 5, 'Perfect height as a footrest and sturdy enough to sit on.'],
    ['Luca B.', 4, 'Colour is slightly deeper than the photos, still lovely.'],
  ],
  'aura-chair': [
    ['Sofia K.', 5, 'Light, comfortable and the powder blue is beautiful against white walls.'],
    ['Nadia F.', 5, 'Bought two for the dining table. They look far more expensive than they are.'],
  ],
  'vela-lounge-chair': [
    ['Chris D.', 5, 'The sage green is calm and the seat is very generous.'],
  ],
  'lumen-armchair': [
    ['Ines V.', 5, 'Exactly the reading chair I wanted. The oak feet are lovely.'],
  ],
  'orbit-side-table': [
    ['Ravi N.', 4, 'Solid oak, beautiful grain. Slightly smaller than I imagined.'],
  ],
  'terra-vase': [
    ['Claire O.', 5, 'The glaze has a subtle variation that makes it feel handmade.'],
  ],
};

export async function seedIfEmpty() {
  const { rows } = await query('select count(*)::int as count from products');
  if (rows[0].count > 0) return;

  const adminHash = await hashPassword('AuraAdmin2026!');
  const demoHash = await hashPassword('demo1234');

  await query(
    `insert into users (name, email, password_hash, role) values
      ('AURA Studio', 'admin@aura.studio', $1, 'admin'),
      ('Demo Customer', 'demo@aura.studio', $2, 'customer')
     on conflict (email) do nothing`,
    [adminHash, demoHash]
  );

  const categoryIds = {};
  for (const category of CATEGORIES) {
    const { rows: inserted } = await query(
      `insert into categories (slug, name, subtitle, image, accent, sort)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [category.slug, category.name, category.subtitle, category.image, category.accent, category.sort]
    );
    categoryIds[category.slug] = inserted[0].id;
  }

  for (const product of PRODUCTS) {
    await query(
      `insert into products
        (slug, name, category_id, price, compare_price, short_description, description, image, images,
         colors, stock, badge, is_new, is_bestseller, popularity, dimensions, materials, specs)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18::jsonb)`,
      [
        product.slug,
        product.name,
        categoryIds[product.category],
        product.price,
        product.comparePrice,
        product.shortDescription,
        product.description,
        product.image,
        JSON.stringify(product.images),
        JSON.stringify(product.colors),
        product.stock,
        product.badge,
        product.isNew,
        product.isBestseller,
        product.popularity,
        product.dimensions,
        product.materials,
        JSON.stringify(product.specs.map(([label, value]) => ({ label, value }))),
      ]
    );
  }

  for (const post of POSTS) {
    await query(
      `insert into posts (slug, title, category, excerpt, body, image, published_at)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [post.slug, post.title, post.category, post.excerpt, post.body, post.image, post.publishedAt]
    );
  }

  for (const [slug, reviews] of Object.entries(REVIEWS)) {
    const { rows: productRows } = await query('select id from products where slug = $1', [slug]);
    if (!productRows[0]) continue;
    for (const [author, rating, body] of reviews) {
      await query('insert into reviews (product_id, author, rating, body) values ($1,$2,$3,$4)', [
        productRows[0].id,
        author,
        rating,
        body,
      ]);
    }
  }

  await query(
    `insert into discount_codes (code, percent, description, active) values
      ('AURA15', 15, 'Spring 2026 welcome offer', true),
      ('WELCOME10', 10, 'First order for new clients', true)
     on conflict (code) do nothing`
  );

  console.log('seeded AURA catalogue');
}
