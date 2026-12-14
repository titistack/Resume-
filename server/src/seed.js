import { query } from './db.js';
import { hashPassword } from './auth.js';

const CATEGORIES = [
  {
    slug: 'sofas',
    name: 'مبل',
    subtitle: 'نشیمن‌های عمیق، خطوط نرم',
    image: '/images/products/nordic-sofa.jpg',
    accent: 'sand',
    sort: 1,
  },
  {
    slug: 'chairs',
    name: 'صندلی',
    subtitle: 'آسایش مجسمه‌وار',
    image: '/images/products/aura-chair.jpg',
    accent: 'blue',
    sort: 2,
  },
  {
    slug: 'poufs',
    name: 'پاف',
    subtitle: 'حجم‌های بازیگوش',
    image: '/images/products/soft-pouf.jpg',
    accent: 'lavender',
    sort: 3,
  },
  {
    slug: 'decor',
    name: 'دکور',
    subtitle: 'جزئیات آرام و پایانی',
    image: '/images/products/terra-vase.jpg',
    accent: 'sage',
    sort: 4,
  },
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
    name: 'صندلی ابری',
    category: 'chairs',
    price: 240,
    comparePrice: 290,
    shortDescription: 'صندلی راحتی بوکله با فرم گرد که انگار بالای پایه‌اش شناور است.',
    description:
      'صندلی ابری نرم‌ترین سیلوئت مجموعه ماست. رویه آن با پارچه بوکله ایتالیایی متراکم و دست‌دوز پوشیده شده و پوسته گردش طوری دور بدن می‌پیچد که ساعات طولانی نشستن هم خسته‌کننده نباشد. پایه فرورفته، فرم را از زمین جدا می‌کند تا گوشه‌ای از اتاق به جای ماندن تبدیل شود.',
    image: '/images/products/cloud-chair.jpg',
    images: ['/images/products/cloud-chair.jpg', '/images/lifestyle/editorial-living.jpg', MATERIAL.boucle],
    colors: [swatch('یاسی', 'lilac'), swatch('کرم', 'cream'), swatch('مریم‌گلی', 'sage')],
    stock: 12,
    badge: 'پرفروش',
    isNew: false,
    isBestseller: true,
    popularity: 98,
    dimensions: 'عرض ۸۶ × عمق ۸۲ × ارتفاع ۷۲ سانتی‌متر · ارتفاع نشیمن ۴۲ سانتی‌متر',
    materials: 'پارچه بوکله ایتالیایی (۷۲٪ پشم، ۲۸٪ پلی‌آمید)، بدنه راش، فوم با برگشت‌پذیری بالا',
    specs: [
      ['بدنه', 'راش و تخته چندلایه با گواهی FSC'],
      ['پرکردنی', 'فوم با برگشت‌پذیری بالا و لایه رویی آمیخته با پر'],
      ['رویه', 'قابل جداشدن، مناسب خشک‌شویی'],
      ['ساخت', 'ساخت پرتغال'],
    ],
  },
  {
    slug: 'nordic-sofa',
    name: 'مبل نوردیک',
    category: 'sofas',
    price: 540,
    comparePrice: null,
    shortDescription: 'مبل سه‌نفره کوتاه با پارچه کتان شسته و بدنه باریک بلوط.',
    description:
      'برای عصرهای طولانی ساخته شده است. مبل نوردیک تناسباتش را کوتاه و سخاوتمندانه نگه می‌دارد؛ پارچه کتان شسته هر سال نرم‌تر می‌شود و پایه‌های باریک بلوط کل حجم را از زمین بلند می‌کنند تا نور از زیر آن عبور کند.',
    image: '/images/products/nordic-sofa.jpg',
    images: ['/images/products/nordic-sofa.jpg', '/images/lifestyle/beige-sofa.jpg', MATERIAL.oak],
    colors: [swatch('شنی', 'sand'), swatch('مه‌آلود', 'fog'), swatch('خاکی', 'clay')],
    stock: 6,
    badge: 'پرفروش',
    isNew: false,
    isBestseller: true,
    popularity: 95,
    dimensions: 'عرض ۲۱۴ × عمق ۹۲ × ارتفاع ۷۴ سانتی‌متر · ارتفاع نشیمن ۴۰ سانتی‌متر',
    materials: 'کتان شسته (۱۰۰٪ کتان اروپایی)، پایه بلوط توپر، فوم سرد‌عمل‌آمده',
    specs: [
      ['نشیمن', 'سه نفره، با رویه قابل جداشدن'],
      ['بدنه', 'چوب سخت خشک‌شده در کوره، اتصال گوشه‌ای'],
      ['کوسن', 'آمیخته پر و فوم، برگشت‌پذیر'],
      ['ساخت', 'ساخت لیتوانی'],
    ],
  },
  {
    slug: 'soft-pouf',
    name: 'پاف نرم',
    category: 'poufs',
    price: 180,
    comparePrice: 210,
    shortDescription: 'پاف استوانه‌ای مخمل که هم صندلی است، هم میز کنار و هم زیرپایی.',
    description:
      'یک درز، یک استوانه کامل. پاف نرم به اندازه‌ای متراکم است که روی آن بنشینید و به اندازه‌ای لطیف که پاهایتان را رویش بگذارید. رویه آن مخمل کوتاه‌پرزی است که نور را مثل لایه‌ای آبرنگ بازمی‌تاباند.',
    image: '/images/products/soft-pouf.jpg',
    images: ['/images/products/soft-pouf.jpg', '/images/lifestyle/bright-living.jpg', MATERIAL.boucle],
    colors: [swatch('یاسی', 'lilac'), swatch('شنی', 'sand'), swatch('صورتی محو', 'blush')],
    stock: 24,
    badge: null,
    isNew: false,
    isBestseller: true,
    popularity: 92,
    dimensions: 'قطر ۵۲ × ارتفاع ۳۸ سانتی‌متر',
    materials: 'مخمل آمیخته با پنبه، هسته فوم قالبی',
    specs: [
      ['پرکردنی', 'یک هسته فوم قالبی'],
      ['رویه', 'مخمل کوتاه‌پرز با زیپ پنهان'],
      ['وزن', '۶٫۴ کیلوگرم'],
      ['ساخت', 'ساخت پرتغال'],
    ],
  },
  {
    slug: 'aura-chair',
    name: 'صندلی آورا',
    category: 'chairs',
    price: 310,
    comparePrice: null,
    shortDescription: 'صندلی با پوسته قالب‌گیری‌شده و پرداخت آرام آبی پودری.',
    description:
      'صندلی آورا مطالعه‌ای در یک خط پیوسته است. پوسته در یک قالب واحد پرس می‌شود و سپس با لعاب مات آبی پودری پرداخت می‌شود. پایه‌های لوله‌ای باریک، فرم را تقریباً بی‌وزن نشان می‌دهند.',
    image: '/images/products/aura-chair.jpg',
    images: ['/images/products/aura-chair.jpg', '/images/lifestyle/minimal-living.jpg', MATERIAL.oak],
    colors: [swatch('آبی پودری', 'blue'), swatch('استخوانی', 'ivory')],
    stock: 9,
    badge: 'پرفروش',
    isNew: false,
    isBestseller: true,
    popularity: 90,
    dimensions: 'عرض ۴۸ × عمق ۵۲ × ارتفاع ۸۰ سانتی‌متر · ارتفاع نشیمن ۴۵ سانتی‌متر',
    materials: 'پوسته روکش زبان‌گنجشک پرس‌شده، پایه فولادی رنگ‌پودری',
    specs: [
      ['پوسته', 'روکش زبان‌گنجشک پرس‌شده با لاک مات'],
      ['پایه', 'فولاد رنگ‌پودری با محافظ نمدی'],
      ['روی هم‌چینی', 'تا چهار عدد روی هم'],
      ['ساخت', 'ساخت دانمارک'],
    ],
  },
  {
    slug: 'lumen-armchair',
    name: 'صندلی راحتی لومن',
    category: 'chairs',
    price: 460,
    comparePrice: null,
    shortDescription: 'صندلی راحتی بوکله کرم با پشتی منحنی و پایه‌های بلوط.',
    description:
      'لومن صندلی کتاب‌خواندن است. پشتی کمی بیشتر از انتظار شما منحنی می‌شود، نشیمن کمی عمیق‌تر است و کل فرم با بوکله کرم پوشیده شده تا اتاق حتی در نور زمستان هم گرم بماند.',
    image: '/images/products/lumen-armchair.jpg',
    images: ['/images/products/lumen-armchair.jpg', '/images/lifestyle/japandi.jpg', MATERIAL.boucle],
    colors: [swatch('کرم', 'cream'), swatch('شنی', 'sand')],
    stock: 5,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 84,
    dimensions: 'عرض ۷۸ × عمق ۸۰ × ارتفاع ۷۴ سانتی‌متر · ارتفاع نشیمن ۴۳ سانتی‌متر',
    materials: 'بوکله (۶۸٪ پشم، ۳۲٪ پلی‌استر بازیافتی)، پایه بلوط توپر',
    specs: [
      ['بدنه', 'بلوط توپر با پرداخت دستی'],
      ['پرکردنی', 'فنر جیبی و فوم'],
      ['رویه', 'قابل جداشدن'],
      ['ساخت', 'ساخت پرتغال'],
    ],
  },
  {
    slug: 'vela-lounge-chair',
    name: 'صندلی لمسی ولا',
    category: 'chairs',
    price: 520,
    comparePrice: 590,
    shortDescription: 'صندلی راحتی سبز مریم‌گلی با پوسته پهن و مجسمه‌وار.',
    description:
      'ولا نامش را از قوس بادبانی‌شکل پشتی‌اش گرفته است. رویه بافت متراکم مریم‌گلی روی پایه بلوط روشن، آن‌قدر جادار است که دو نفر روبه‌روی هم گفت‌وگو کنند.',
    image: '/images/products/vela-lounge-chair.jpg',
    images: ['/images/products/vela-lounge-chair.jpg', '/images/lifestyle/scandi-sunlit.jpg', MATERIAL.oak],
    colors: [swatch('مریم‌گلی', 'sage'), swatch('کرم', 'cream')],
    stock: 4,
    badge: 'جدید',
    isNew: true,
    isBestseller: false,
    popularity: 80,
    dimensions: 'عرض ۹۲ × عمق ۸۸ × ارتفاع ۷۶ سانتی‌متر · ارتفاع نشیمن ۴۱ سانتی‌متر',
    materials: 'بافت آمیخته پشم، پایه بلوط توپر',
    specs: [
      ['بدنه', 'بلوط توپر با تقویت فولادی'],
      ['پرکردنی', 'فوم با برگشت‌پذیری بالا'],
      ['رویه', 'بافت آمیخته پشم، مقاومت ۴۰٬۰۰۰ مارتیندیل'],
      ['ساخت', 'ساخت اسپانیا'],
    ],
  },
  {
    slug: 'cove-ottoman',
    name: 'عثمانی کاو',
    category: 'poufs',
    price: 220,
    comparePrice: null,
    shortDescription: 'عثمانی بوکله کرم روی پایه کوتاه بلوط.',
    description:
      'کاو مرکز آرام یک چیدمان نشیمن است. فرم استوانه‌ای آن با همان بوکله صندلی ابری پوشیده شده تا قطعات اتاق‌های مختلف هم به هم مربوط بمانند.',
    image: '/images/products/cove-ottoman.jpg',
    images: ['/images/products/cove-ottoman.jpg', '/images/lifestyle/beige-room.jpg', MATERIAL.boucle],
    colors: [swatch('کرم', 'cream'), swatch('خاکی', 'clay')],
    stock: 15,
    badge: 'جدید',
    isNew: true,
    isBestseller: false,
    popularity: 70,
    dimensions: 'قطر ۶۸ × ارتفاع ۳۶ سانتی‌متر',
    materials: 'رویه بوکله، حلقه پایه بلوط توپر',
    specs: [
      ['پرکردنی', 'فوم قالبی با چگالی متوسط'],
      ['پایه', 'بلوط توپر با محافظ نمدی'],
      ['وزن', '۱۱٫۲ کیلوگرم'],
      ['ساخت', 'ساخت پرتغال'],
    ],
  },
  {
    slug: 'mellow-daybed',
    name: 'تخت‌روز ملو',
    category: 'sofas',
    price: 780,
    comparePrice: null,
    shortDescription: 'تخت‌روز کتان سفید شکری برای اتاقی که همه‌کاره است.',
    description:
      'نیمی مبل، نیمی تخت مهمان و کاملاً آرام. ملو روی بدنه‌ای باریک با دو کوسن جدا ساخته شده؛ روزها نشیمن است و شب‌هایی که مهمانی طول می‌کشد، تخت.',
    image: '/images/products/mellow-daybed.jpg',
    images: ['/images/products/mellow-daybed.jpg', '/images/lifestyle/bright-living.jpg', MATERIAL.oak],
    colors: [swatch('استخوانی', 'ivory'), swatch('مه‌آلود', 'fog')],
    stock: 3,
    badge: 'جدید',
    isNew: true,
    isBestseller: false,
    popularity: 65,
    dimensions: 'عرض ۱۹۶ × عمق ۸۶ × ارتفاع ۶۸ سانتی‌متر · یک نفره',
    materials: 'کتان شسته، بدنه راش توپر، کوسن آمیخته پر',
    specs: [
      ['بدنه', 'راش توپر با پایه‌های مخروطی'],
      ['کوسن', 'دو کوسن پشتی جداگانه همراه محصول'],
      ['رویه', 'قابل جداشدن، قابل شست‌وشو با ماشین در ۳۰ درجه'],
      ['ساخت', 'ساخت لیتوانی'],
    ],
  },
  {
    slug: 'orbit-side-table',
    name: 'میز کنار مبل اوربیت',
    category: 'decor',
    price: 190,
    comparePrice: null,
    shortDescription: 'میز کنار گرد بلوط روی پایه مجسمه‌وار.',
    description:
      'اوربیت از یک تکه بلوط تراشیده می‌شود. پایه در میانه باریک می‌شود تا صفحه میز معلق به نظر برسد؛ حرکتی کوچک که اتاق را حساب‌شده نشان می‌دهد.',
    image: '/images/products/orbit-table.jpg',
    images: ['/images/products/orbit-table.jpg', '/images/lifestyle/wooden-decor.jpg', MATERIAL.oak],
    colors: [swatch('بلوط', 'oak')],
    stock: 20,
    badge: 'جدید',
    isNew: true,
    isBestseller: false,
    popularity: 60,
    dimensions: 'قطر ۴۲ × ارتفاع ۴۶ سانتی‌متر',
    materials: 'بلوط توپر اروپایی با پرداخت روغن طبیعی',
    specs: [
      ['متریال', 'بلوط توپر با گواهی FSC'],
      ['پرداخت', 'روغن موم سخت، مات'],
      ['نگهداری', 'با پارچه نمناک پاک شود'],
      ['ساخت', 'ساخت لهستان'],
    ],
  },
  {
    slug: 'terra-vase',
    name: 'گلدان ترا',
    category: 'decor',
    price: 85,
    comparePrice: 105,
    shortDescription: 'گلدان سرامیکی بلند استخوانی با فرم چرخ‌کاری‌شده نرم.',
    description:
      'ترا در دسته‌های کوچک با دست چرخ می‌خورد، پس هر گلدان تفاوت‌های ریز لعاب خودش را دارد. با پامپاس، شاخه یا حتی خالی پر کنید.',
    image: '/images/products/terra-vase.jpg',
    images: ['/images/products/terra-vase.jpg', '/images/lifestyle/table-plant.jpg', MATERIAL.oak],
    colors: [swatch('استخوانی', 'ivory'), swatch('تراکوتا', 'terracotta')],
    stock: 30,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 55,
    dimensions: 'قطر ۱۶ × ارتفاع ۳۴ سانتی‌متر',
    materials: 'سفال سنگی چرخ‌کاری‌شده، لعاب مات',
    specs: [
      ['متریال', 'سفال سنگی'],
      ['پرداخت', 'لعاب مات واکنشی'],
      ['ضد نفوذ', 'بله، داخل آن آب‌بندی شده'],
      ['ساخت', 'ساخت پرتغال'],
    ],
  },
  {
    slug: 'linen-cushion-set',
    name: 'ست کوسن کتان',
    category: 'decor',
    price: 65,
    comparePrice: null,
    shortDescription: 'سه کوسن کتان سنگ‌شور در رنگ‌های جوی، صورتی محو و شنی.',
    description:
      'سریع‌ترین راه برای تغییر یک مبل. ست کوسن ما سه تن از همان کتان سنگ‌شور را لایه‌لایه می‌کند و آسترهای پر، فرمشان را نگه می‌دارند.',
    image: '/images/products/linen-cushions.jpg',
    images: ['/images/products/linen-cushions.jpg', '/images/lifestyle/beige-sofa.jpg', MATERIAL.boucle],
    colors: [swatch('جوی', 'oat'), swatch('صورتی محو', 'blush')],
    stock: 40,
    badge: 'جدید',
    isNew: true,
    isBestseller: false,
    popularity: 50,
    dimensions: '۵۰ × ۵۰ سانتی‌متر · ست سه‌تایی',
    materials: 'کتان سنگ‌شور، آستر پر',
    specs: [
      ['ست', 'سه رویه با آستر'],
      ['رویه', '۱۰۰٪ کتان، قابل جداشدن'],
      ['نگهداری', 'شست‌وشو با ماشین در ۳۰ درجه، خشک‌کردن روی بند'],
      ['ساخت', 'ساخت لیتوانی'],
    ],
  },
  {
    slug: 'halo-floor-lamp',
    name: 'آباژور هالو',
    category: 'decor',
    price: 340,
    comparePrice: null,
    shortDescription: 'آباژور قوسی باریک با حباب کتان و نور گرم و نرم.',
    description:
      'هالو روی صندلی کتاب‌خوانی خم می‌شود بی‌آنکه جای زمین بگیرد. حباب کتان نور گرم ۲۷۰۰ کلوین را پخش می‌کند و دیمر در ارتفاع دست روی ساقه قرار دارد.',
    image: '/images/products/halo-lamp.jpg',
    images: ['/images/products/halo-lamp.jpg', '/images/lifestyle/editorial-living.jpg', MATERIAL.oak],
    colors: [swatch('مشکی', 'black'), swatch('شنی', 'sand')],
    stock: 7,
    badge: null,
    isNew: false,
    isBestseller: false,
    popularity: 45,
    dimensions: 'ارتفاع ۱۶۸ × بازه ۹۲ سانتی‌متر · قطر حباب ۴۰ سانتی‌متر',
    materials: 'فولاد رنگ‌پودری، حباب کتان، پایه سنگ مرمر',
    specs: [
      ['نور', 'سرپیچ E27، حداکثر ۱۲ وات LED، لامپ ۲۷۰۰K همراه محصول'],
      ['دیمر', 'دیمر چرخشی روی سیم'],
      ['کابل', '۲٫۴ متر، روکش پارچه‌ای'],
      ['ساخت', 'ساخت ایتالیا'],
    ],
  },
];

const POSTS = [
  {
    slug: 'minimalist-living',
    title: 'معماری آرامِ کمتر',
    category: 'زندگی مینیمال',
    excerpt: 'چرا کم‌کردن مبلمان سریع‌ترین راه برای کامل‌شدن یک اتاق است.',
    image: '/images/lifestyle/minimal-living.jpg',
    publishedAt: '2026-11-18',
    body: `مینیمالیسم را معمولاً با خالی‌بودن اشتباه می‌گیرند. در عمل، مینیمالیسم نوعی ویرایش است: نگه‌داشتن قطعاتی که چند کار را با هم انجام می‌دهند و سپردن بقیه فضا به فاصله میان آن‌ها.

از کف اتاق شروع کنید. اتاقی که سطح کف قابل‌دیدن دارد بزرگ‌تر و آرام‌تر خوانده می‌شود؛ به همین دلیل مبلمان کوتاه و پایه‌بلند در آپارتمان‌های کوچک این‌قدر خوب کار می‌کند. مبل نوردیک بر همین اصل ساخته شده است — بدنه‌ای باریک از بلوط، نشیمنی کوتاه و هیچ چیز اضافه‌ای که خط را قطع کند.

بعد به سطوح نگاه کنید. هر سطح افقی اشیا را جمع می‌کند، پس تعدادشان را کم کنید. یک میز کنار بزرگ بهتر از سه میز کوچک است و یک گلدان روی یک کنسول بلند همیشه بهتر از یک دسته شیء خوانده می‌شود.

در پایان تصمیم بگیرید اتاق برای چه کاری است. نشیمنی که هم‌زمان دفتر کار، غذاخوری و ورزشگاه است هرگز آرام نمی‌شود. مینیمالیسم بیشتر تصمیمی درباره اولویت‌هاست که قابل‌دیدن شده است.`,
  },
  {
    slug: 'scandinavian-furniture',
    title: 'چرا فرم‌های نرم ماندگارند',
    category: 'مبلمان اسکاندیناوی',
    excerpt: 'سنت شمالی مبلمان گرد و سخاوتمند — و اینکه چرا هنوز کار می‌کند.',
    image: '/images/lifestyle/scandi-sunlit.jpg',
    publishedAt: '2026-11-04',
    body: `مبلمان اسکاندیناوی همیشه با نور شکل گرفته است. در سرزمینی که نیمی از سال نور روز کم است، مبلمانی که نور را بازمی‌تاباند و نرم می‌کند یک ضرورت عملی است، نه انتخاب تزئینی.

به همین دلیل سیلوئت گرد است. پشتی منحنی نور را در لبه خود می‌گیرد؛ گوشه تیز آن را از دست می‌دهد. رنگ‌بندی هم به همین دلیل روشن می‌ماند: بلوط، پشم، کتان و بوکله همه نور را نگه می‌دارند و آن را جذب نمی‌کنند.

نیمه دیگر این سنت، صداقت در متریال است. صندلی باید شبیه چیزی باشد که از آن ساخته شده. صندلی ابری ما بوکله، درزها و وزنش را نشان می‌دهد؛ چیزی پشت روکش پنهان نشده است.

همین موضوع باعث می‌شود این قطعات خوب قدیمی شوند. فرم‌های نرم و متریال طبیعی مثل ترندها تاریخ انقضا ندارند؛ هر سال فقط کمی شخصیت بیشتری جمع می‌کنند.`,
  },
  {
    slug: 'interior-design-trends-2026',
    title: 'بازگشت آرامش لمسی',
    category: 'ترندهای طراحی داخلی',
    excerpt: 'پنج مسیر که فضای داخلی ۲۰۲۶ را شکل می‌دهد، از بوکله تا رنگ‌های کم‌اشباع.',
    image: '/images/lifestyle/beige-room.jpg',
    publishedAt: '2026-10-22',
    body: `پس از چند فصل پرکاری و شلوغی، فضاهای داخلی به سمت سکوت برمی‌گردند — اما سکوتی لمسی. این‌ها چیزهایی است که در استودیو می‌بینیم.

**بافت به جای طرح.** به جای نقش‌های چاپی، اتاق‌ها با بوکله، کتان، پشم و سنگ لایه‌بندی می‌شوند. جذابیت از سطح می‌آید، نه از رنگ.

**رنگ‌های کم‌اشباع.** یاسی، مریم‌گلی، آبی پودری و شنی گرم جای سفید خالص را به‌عنوان پایه خنثی می‌گیرند. آرام خوانده می‌شوند اما اتاق را بالینی نمی‌کنند.

**مبلمانی که شناورند.** پایه‌های فرورفته و ساقه‌های باریک سطح کف را قابل‌دیدن نگه می‌دارند و اتاق‌های کوچک‌تر را جادار نشان می‌دهند.

**یک شیء شاخص.** یک صندلی یا آباژور مجسمه‌وار بیشتر از یک اتاق پر از جزئیات کار می‌کند.

**تعمیر به جای تعویض.** خریداران می‌پرسند هر قطعه کجا ساخته شده و آیا رویه‌اش قابل تعویض است. ماندگاری خودش به یک ویژگی طراحی تبدیل شده است.`,
  },
  {
    slug: 'choosing-the-right-furniture',
    title: 'راهنمای اندازه، تناسب و نور',
    category: 'انتخاب مبلمان مناسب',
    excerpt: 'چطور قبل از عاشق‌شدن به یک صندلی، اتاق را درست اندازه بگیریم.',
    image: '/images/lifestyle/japandi.jpg',
    publishedAt: '2026-10-09',
    body: `رایج‌ترین اشتباه در چیدمان مبلمان مسئله سلیقه نیست؛ مسئله اندازه است. صندلی زیبا در اندازه اشتباه هرگز درست حس نمی‌شود.

اول اتاق را اندازه بگیرید، بعد مسیر عبور را. بین مبل و میز جلو مبلی حداقل ۸۰ سانتی‌متر فضای خالی و برای مسیر اصلی رفت‌وآمد ۹۰ سانتی‌متر لازم است. قبل از سفارش، جای پایه‌ها را با نوار نقاشی روی زمین علامت بزنید؛ به‌طور غافلگیرکننده‌ای روشن‌کننده است.

بعد به ارتفاع نگاه کنید. مبل کوتاه اتاق را باز می‌کند، اما به میز جلو مبلی کوتاه‌تری نیاز دارد. اگر سقف کمتر از ۲٫۴ متر است، از قفسه‌های بلند پرهیز کنید و آباژورهای قوسی را به ایستاده ترجیح دهید.

در پایان از نور پیروی کنید. بزرگ‌ترین قطعه را جایی بگذارید که نور روز می‌رسد و گوشه‌های تاریک‌تر را به ذخیره‌سازی اختصاص دهید. اتاقی که حول نور چیده شده باشد همیشه حساب‌شده‌تر از اتاقی است که حول دیوار چیده شده است.`,
  },
  {
    slug: 'creating-comfortable-spaces',
    title: 'لایه‌بندی بافت بدون شلوغی',
    category: 'ساختن فضاهای راحت',
    excerpt: 'یک روش سه‌لایه ساده برای اتاق‌هایی که گرم‌اند اما آرام می‌مانند.',
    image: '/images/lifestyle/bright-living.jpg',
    publishedAt: '2026-09-27',
    body: `راحتی بیشتر مسئله لایه‌هاست. ما در هر پروژه از یک روش سه‌لایه ساده استفاده می‌کنیم.

لایه اول ساختار است: مبل، صندلی، میز. این لایه را کم و سخاوتمندانه نگه دارید — یک قطعه قوی به جای چند قطعه کوچک.

لایه دوم نرمی است: کوسن، پتو، فرش. اینجا می‌توانید رنگ اضافه کنید، اما آن را به دو تن از یک خانواده محدود کنید. ست کوسن کتان در جوی و صورتی محو بیشتر از پنج بالش ناهماهنگ کار می‌کند.

لایه سوم زندگی است: کتاب، گلدان، شمع و چیزهایی که واقعاً استفاده می‌کنید. این لایه باید اجازه تغییر داشته باشد، چون همان لایه‌ای است که اتاق را مال شما می‌کند.

اگر اتاقی ناتمام حس می‌شود، معمولاً به لایه دوم بیشتری نیاز دارد. اگر شلوغ حس می‌شود، لایه سوم زیاد است.`,
  },
];

const REVIEWS = {
  'cloud-chair': [
    ['مریم ل.', 5, 'از آنچه فکر می‌کردم نرم‌تر است و رنگ یاسی دقیقاً مثل عکس است. حالا صندلی کتاب‌خوانی من شده.'],
    ['یونس ر.', 4, 'قطعه زیبایی است. ارسال کمی بیشتر از زمان اعلام‌شده طول کشید اما کیفیت عالی است.'],
    ['پریا س.', 5, 'بوکله متراکم است و فرمش را نگه می‌دارد. مهمان‌ها همیشه درباره‌اش می‌پرسند.'],
  ],
  'nordic-sofa': [
    ['النا م.', 5, 'کوتاه، عمیق و بسیار راحت. در نشیمن کوچک جا می‌شود بدون اینکه فضا را اشغال کند.'],
    ['توماس ه.', 4, 'کتان کمی چین می‌خورد، اما بخشی از ظاهر آن است. ساخت بسیار محکم است.'],
  ],
  'soft-pouf': [
    ['آنا پ.', 5, 'ارتفاعش برای زیرپایی عالی است و آن‌قدر محکم که رویش بنشینی.'],
    ['لوکا ب.', 4, 'رنگش کمی عمیق‌تر از عکس است، با این حال دوستش دارم.'],
  ],
  'aura-chair': [
    ['سوفیا ک.', 5, 'سبک، راحت و آبی پودری‌اش کنار دیوارهای سفید بی‌نظیر است.'],
    ['نادیا ف.', 5, 'دو عدد برای میز غذاخوری خریدم. گران‌تر از قیمتشان به نظر می‌رسند.'],
  ],
  'vela-lounge-chair': [
    ['کریس د.', 5, 'سبز مریم‌گلی آرام است و نشیمنش بسیار جادار.'],
  ],
  'lumen-armchair': [
    ['اینس و.', 5, 'دقیقاً همان صندلی کتاب‌خوانی که می‌خواستم. پایه‌های بلوطش زیباست.'],
  ],
  'orbit-side-table': [
    ['راوی ن.', 4, 'بلوط توپر با رگه‌های زیبا. کمی کوچک‌تر از آنچه تصور می‌کردم.'],
  ],
  'terra-vase': [
    ['کلر ا.', 5, 'لعابش تفاوت‌های ظریفی دارد که آن را دست‌ساز نشان می‌دهد.'],
  ],
};

export async function seedIfEmpty() {
  const { rows } = await query('select count(*) as count from products');
  if (Number(rows[0].count) > 0) return;

  const adminHash = await hashPassword('AuraAdmin2026!');
  const demoHash = await hashPassword('demo1234');

  await query(
    `insert ignore into users (name, email, password_hash, role) values
      ('استودیو آورا', 'admin@aura.studio', ?, 'admin'),
      ('مشتری نمونه', 'demo@aura.studio', ?, 'customer')`,
    [adminHash, demoHash]
  );

  const categoryIds = {};
  for (const category of CATEGORIES) {
    await query(
      `insert into categories (slug, name, subtitle, image, accent, sort)
       values (?,?,?,?,?,?)
       on duplicate key update id = last_insert_id(id)`,
      [category.slug, category.name, category.subtitle, category.image, category.accent, category.sort]
    );
    const { rows: inserted } = await query('select id from categories where slug = ?', [category.slug]);
    categoryIds[category.slug] = inserted[0].id;
  }

  for (const product of PRODUCTS) {
    await query(
      `insert ignore into products
        (slug, name, category_id, price, compare_price, short_description, description, image, images,
         colors, stock, badge, is_new, is_bestseller, popularity, dimensions, materials, specs)
       values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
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
      `insert ignore into posts (slug, title, category, excerpt, body, image, published_at)
       values (?,?,?,?,?,?,?)`,
      [post.slug, post.title, post.category, post.excerpt, post.body, post.image, post.publishedAt]
    );
  }

  for (const [slug, reviews] of Object.entries(REVIEWS)) {
    const { rows: productRows } = await query('select id from products where slug = ?', [slug]);
    if (!productRows[0]) continue;
    for (const [author, rating, body] of reviews) {
      await query('insert into reviews (product_id, author, rating, body) values (?,?,?,?)', [
        productRows[0].id,
        author,
        rating,
        body,
      ]);
    }
  }

  await query(
    `insert ignore into discount_codes (code, percent, description, active) values
      ('AURA15', 15, 'پیشنهاد خوش‌آمدگویی بهار ۱۴۰۵', 1),
      ('WELCOME10', 10, 'اولین سفارش مشتریان تازه', 1)`
  );

  console.log('seeded AURA catalogue');
}
