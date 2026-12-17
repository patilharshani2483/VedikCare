/**
 * VedikCare content — every fact here is taken from the existing production website
 * (its site config, product label data, about story, FAQs and policies). Nothing is
 * invented: when the live site has no data for something (reviews, social profiles,
 * a phone number), it is left out rather than filled with placeholders.
 */

export const SITE_URL = 'https://www.vedikcare.in';

export const brand = {
  name: 'VedikCare',
  tagline: 'Natural Wellness & Diet Support',
  philosophy: 'Not just protein. Nutrition with a purpose.',
  motto: 'Ek sachet. Poora swaad.',
} as const;

export const assets = {
  logoMark: '/assets/brand/logo-mark.webp',
  wordmark: '/assets/brand/logo-wordmark.webp',
  wordmarkCream: '/assets/brand/logo-wordmark-cream.webp',
  ogImage: '/assets/brand/og-image.jpg',
  boxAndSachet: { base: '/assets/brand/og-image', w: 1200, h: 630 },
  sachetFront: '/assets/product/sachet-front',
  sachetTorn: '/assets/product/sachet-torn-body',
  sachetFlap: '/assets/product/sachet-flap.webp',
  glassShake: '/assets/hero/glass-shake',
  glassMilk: '/assets/hero/glass-milk',
  howtoFrames: '/assets/howto/frames.json',
} as const;

/* ------------------------------------------------------------------ pricing */
// Paise, exactly as the live pricing module. The server re-prices every order.
export const PRICE = {
  mrpPaise: 279900,
  unitPaise: 223920,
  discountPaise: 55980,
  discountPercent: 20,
  codFeePaise: 10000,
  maxQty: 10,
} as const;

export const SKU = 'vc-protein-chocolate-28x36g';

/* ------------------------------------------------------------------ catalog */
export type FlavourId = 'chocolate' | 'coffee' | 'vanilla';

export interface Product {
  id: FlavourId;
  sku: string | null;
  slug: string;
  name: string;
  fullName: string;
  flavour: string;
  inStock: boolean;
  description: string;
  pack: string;
  /** Cut-out pack shot with transparency (used on the 3D stage). */
  cutout?: string;
  /** Lifestyle photo (no transparency), base path without extension. */
  photo?: { base: string; w: number; h: number; alt: string };
  /** Multi-angle product renders for true 360° rotation — none exist yet. */
  views?: string[];
  stageAlt: string;
  accent: string;
}

export const product = {
  name: 'VedikCare Protein Powder',
  fullName: 'VedikCare Protein Powder – Chocolate Flavour',
  sachetGrams: 36,
  sachetsPerBox: 28,
  netGrams: 1008,
  proteinPerSachet: 24,
  kcalPerSachet: 138,
} as const;

export const products: Product[] = [
  {
    id: 'chocolate',
    sku: SKU,
    slug: 'chocolate',
    name: 'Chocolate',
    fullName: product.fullName,
    flavour: 'Chocolate flavour',
    inStock: true,
    description:
      'A powerful blend of plant and dairy proteins, traditional Indian botanicals and a probiotic — sweetened naturally with monk fruit.',
    pack: 'Box of 28 sachets × 36 g (1,008 g)',
    cutout: assets.sachetFront,
    photo: { base: '/assets/brand/og-image', w: 1200, h: 630, alt: 'VedikCare Protein Powder chocolate flavour: the box of 28 serves beside a single-serve sachet' },
    stageAlt: 'VedikCare Protein Powder chocolate sachet, 36 g',
    accent: '#60351F',
  },
  {
    id: 'coffee',
    sku: null,
    slug: 'coffee',
    name: 'Coffee',
    fullName: 'VedikCare Protein Powder – Coffee Flavour',
    flavour: 'Coffee flavour',
    inStock: false,
    description:
      'The same 24 g protein per sachet, with no added sugar, artificial sweeteners or fillers — now in coffee. Out of stock right now; back soon.',
    pack: 'Box of 28 sachets × 36 g',
    photo: { base: '/assets/product/coffee-box-and-sachet-1200', w: 1200, h: 800, alt: 'VedikCare Protein Powder, coffee flavour: a box of 28 serves and a single-serve sachet' },
    stageAlt: 'VedikCare Protein Powder, coffee flavour: a box of 28 serves and a single-serve sachet',
    accent: '#3B2116',
  },
  {
    id: 'vanilla',
    sku: null,
    slug: 'vanilla',
    name: 'Vanilla',
    fullName: 'VedikCare Protein Powder – Vanilla Flavour',
    flavour: 'Vanilla flavour',
    inStock: false,
    description:
      'The same 24 g protein per sachet, with no added sugar, artificial sweeteners or fillers — now in vanilla. Out of stock right now; back soon.',
    pack: 'Box of 28 sachets × 36 g',
    photo: { base: '/assets/product/vanilla-box-and-sachet-1200', w: 1200, h: 800, alt: 'VedikCare Protein Powder, vanilla flavour: a box of 28 serves and a single-serve sachet' },
    stageAlt: 'VedikCare Protein Powder, vanilla flavour: a box of 28 serves and a single-serve sachet',
    accent: '#B48A4E',
  },
];

export const flagship = products[0];

/* ------------------------------------------------------------- claims & USPs */
export const promises = ['No added sugar', 'No artificial sweeteners', 'No fillers'] as const;

export const marquee = [
  'No added sugar',
  'No artificial sweeteners',
  'No fillers',
  '24 g protein',
  'Single serve',
  '100% vegetarian',
  'Made in Bharat',
] as const;

export type IconName =
  | 'scoop' | 'bag' | 'shield' | 'cal' | 'clock' | 'leaf' | 'bolt' | 'muscle' | 'gut'
  | 'truck' | 'lock' | 'mail' | 'pin' | 'phone' | 'receipt' | 'search' | 'user' | 'cart'
  | 'menu' | 'close' | 'plus' | 'minus' | 'arrow' | 'arrowLeft' | 'check' | 'chevron' | 'pause' | 'play' | 'drag' | 'sun' | 'moon' | 'spark' | 'box' | 'flag' | 'eye';

export const sachetAdvantages: { icon: IconName; title: string; text: string }[] = [
  { icon: 'scoop', title: 'No measuring hassle', text: 'Pre-measured 36 g serving in every sachet — no scoop, no spills, no guesswork.' },
  { icon: 'bag', title: 'Easy to carry', text: 'Slip one in your bag for travel, office or the gym.' },
  { icon: 'shield', title: 'Hygienically packed', text: 'Individually sealed to keep every serve fresh and clean.' },
  { icon: 'cal', title: 'Portion control', text: 'The right amount, every time — 24 g protein per sachet.' },
  { icon: 'clock', title: 'Quick & easy', text: 'Just mix, shake and enjoy.' },
];

export const benefits: { icon: IconName; title: string; text: string }[] = [
  { icon: 'bolt', title: 'Energy support', text: 'A protein-rich serve to keep you going through the day.' },
  { icon: 'muscle', title: 'Muscle recovery', text: '24 g protein per sachet for your post-workout nutrition.' },
  { icon: 'leaf', title: 'Daily nutrition', text: 'Multi-source proteins plus moringa, pumpkin seed and herbs.' },
  { icon: 'gut', title: 'Gut friendly', text: 'With a probiotic — Bacillus coagulans, 1 billion CFU per serving.' },
];

/** Printed on the pack itself. */
export const packClaim = 'Helps maintain healthy blood sugar levels';

/* -------------------------------------------------------------- ingredients */
export type IngredientGroup = 'Protein' | 'Botanical' | 'Sweetener' | 'Probiotic';

export interface Ingredient {
  id: string;
  name: string;
  group: IngredientGroup;
  image: string | null;
  text: string;
}

export const ingredients: Ingredient[] = [
  { id: 'pea', name: 'Pea Protein Isolate', group: 'Protein', image: '/assets/ingredients/pea.webp', text: 'A high-quality plant protein source.' },
  { id: 'mung', name: 'Mung Bean Protein', group: 'Protein', image: '/assets/ingredients/mung.webp', text: 'A natural & light protein for daily nutrition.' },
  { id: 'whey', name: 'Whey Protein Concentrate', group: 'Protein', image: '/assets/ingredients/whey.webp', text: 'A complete protein with essential amino acids.' },
  { id: 'moringa', name: 'Moringa Powder', group: 'Botanical', image: '/assets/ingredients/moringa.webp', text: 'A nutrient-rich superfood.' },
  { id: 'pumpkin', name: 'Pumpkin Seed Powder', group: 'Botanical', image: '/assets/ingredients/pumpkin.webp', text: 'A natural source of protein and nutrients.' },
  { id: 'fenugreek', name: 'Fenugreek', group: 'Botanical', image: '/assets/ingredients/fenugreek.webp', text: 'A traditional herb valued in Indian wellness routines.' },
  { id: 'vijaysar', name: 'Vijaysar', group: 'Botanical', image: '/assets/ingredients/vijaysar.webp', text: 'A traditional herb valued in Indian wellness routines.' },
  { id: 'monk', name: 'Monk Fruit', group: 'Sweetener', image: '/assets/ingredients/monk.webp', text: 'A plant-based, zero-calorie natural sweetener.' },
  { id: 'probiotic', name: 'Bacillus coagulans (MTCC 5856)', group: 'Probiotic', image: null, text: 'A probiotic — 1 billion CFU per serving.' },
];

export const neverAdded = ['Added sugar', 'Artificial sweeteners', 'Fillers'] as const;
export const allergen = 'Contains milk. May contain traces of soy & nuts.';
export const caution =
  'Do not exceed the recommended daily usage. Pregnant or lactating women, individuals with food allergies or medical conditions should consult a healthcare professional before use. Keep out of reach of children.';

/* ---------------------------------------------------------------- nutrition */
export const nutrition = {
  serving: 'Serving size: 36 g · 28 per pack',
  batchNote: 'Nutrient values may vary between batches.',
  footnote:
    '%RDA calculated as per 2000 kcal diet for men at sedentary work as per ICMR-NIN 2020 Guidelines. ** %RDA value not established.',
  highlights: [
    { value: '24', unit: 'g', label: 'Protein per sachet' },
    { value: '138', unit: 'kcal', label: 'Energy per serve' },
    { value: '0', unit: 'g', label: 'Added sugar' },
    { value: '1', unit: 'billion', label: 'Probiotic CFU' },
  ],
  rows: [
    { nutrient: 'Energy', per100: '384 kcal', perServe: '138 kcal', rda: '6.9%' },
    { nutrient: 'Protein', per100: '66.6 g', perServe: '24 g', rda: '44.44%' },
    { nutrient: 'Carbohydrate', per100: '14.3 g', perServe: '5.2 g', rda: '1.73%' },
    { nutrient: 'Total sugar', per100: '3.5 g', perServe: '1.3 g', rda: '**', sub: true },
    { nutrient: 'Added sugar', per100: '0 g', perServe: '0 g', rda: '0.0%', sub: true },
    { nutrient: 'Dietary fibre', per100: '5.3 g', perServe: '1.9 g', rda: '6.33%', sub: true },
    { nutrient: 'Total fat', per100: '6.8 g', perServe: '2.4 g', rda: '3.58%' },
    { nutrient: 'Saturated fat', per100: '2.0 g', perServe: '0.7 g', rda: '3.18%', sub: true },
    { nutrient: 'Trans fat', per100: '0 g', perServe: '0 g', rda: '0.0%', sub: true },
    { nutrient: 'Cholesterol', per100: '18 mg', perServe: '6.5 mg', rda: '**' },
    { nutrient: 'Sodium', per100: '60 mg', perServe: '22 mg', rda: '1.1%' },
    { nutrient: 'Probiotic (B. coagulans)', per100: '2.77 billion CFU', perServe: '1 billion CFU', rda: '**' },
  ],
} as const;

/* ----------------------------------------------------------------- how to use */
export const howTo = {
  steps: [
    { num: '01', title: 'Pour', text: 'Empty 1 sachet (approx. 36 g) into 200 ml water or milk.' },
    { num: '02', title: 'Shake', text: 'Shake well or use a blender to mix.' },
    { num: '03', title: 'Enjoy', text: 'Your thick & creamy protein shake is ready.' },
  ],
  when: [
    { icon: 'muscle' as IconName, title: 'After workout', text: 'Supports your post-workout nutrition.' },
    { icon: 'sun' as IconName, title: 'In the morning', text: 'A protein-rich start to your day.' },
    { icon: 'leaf' as IconName, title: 'As a healthy snack', text: 'A convenient and nourishing option anytime.' },
  ],
  who: 'Made for men & women.',
};

/* --------------------------------------------------------------- product rows */
export const productDetails: [string, string][] = [
  ['Product', product.fullName],
  ['Flavour', 'Chocolate'],
  ['Pack', `Box of 28 sachets × ${product.sachetGrams} g`],
  ['Net weight', `${product.netGrams.toLocaleString('en-IN')} g`],
  ['Protein', `${product.proteinPerSachet} g per sachet`],
  ['Energy', `${product.kcalPerSachet} kcal per sachet`],
  ['Protein sources', 'Pea protein isolate, mung bean protein, whey protein concentrate'],
  ['Botanicals', 'Moringa, pumpkin seed, fenugreek, vijaysar'],
  ['Sweetener', 'Monk fruit (no added sugar, no artificial sweeteners)'],
  ['Probiotic', 'Bacillus coagulans (MTCC 5856), 1 billion CFU per serve'],
  ['Diet', 'Vegetarian · contains milk'],
  ['Allergens', allergen],
];

/* ---------------------------------------------------------------------- FAQ */
export interface Faq { q: string; a: string; group: 'Product' | 'Ordering' }

export const faqs: Faq[] = [
  { group: 'Product', q: 'How many sachets are in a box?', a: '28 sachets of 36 g each (1,008 g in total). Sachets are sold by the box, not individually.' },
  { group: 'Product', q: 'How do I make the shake?', a: 'Empty 1 sachet (approx. 36 g) into 200 ml water or milk, then shake well or use a blender to mix.' },
  { group: 'Product', q: 'When should I have it?', a: 'After a workout, in the morning, or as a convenient snack. Don’t exceed the recommended daily usage.' },
  { group: 'Product', q: 'Is it vegetarian?', a: 'Yes, it is 100% vegetarian. It contains milk (whey protein concentrate) and may contain traces of soy and nuts.' },
  { group: 'Product', q: 'Does it contain sugar?', a: 'There is no added sugar and no artificial sweetener — it is sweetened with monk fruit. Each sachet has 1.3 g of total sugar from its ingredients.' },
  { group: 'Product', q: 'Who can use it?', a: 'It is made for men and women. Pregnant or lactating women, and anyone with a food allergy or a medical condition, should consult a healthcare professional before use.' },
  { group: 'Ordering', q: 'What does delivery cost?', a: 'Nothing when you pay online — delivery is free on every prepaid order. For cash on delivery there is a flat ₹100 charge per order. Enter your pincode on the Shop page or at checkout to check that we deliver to you.' },
  { group: 'Ordering', q: 'Can I pay cash on delivery?', a: 'Yes, where our courier collects cash. Choose “Cash on delivery” at checkout: a flat ₹100 charge is added to the order (not per box), and you pay the full amount to the courier when your order arrives.' },
  { group: 'Ordering', q: 'Will I get an invoice?', a: 'Yes. Every order gets an invoice by email once it is confirmed (once the payment goes through, or straight away for cash on delivery), and you can download it again from your order page.' },
  { group: 'Ordering', q: 'How do I track my order?', a: 'Use the link in your confirmation email, or enter your order number and email / mobile on the Track order page.' },
  { group: 'Ordering', q: 'Where do you deliver?', a: 'For now we deliver only within Gujarat. Enter your pincode on the product page or at checkout to see whether we deliver to you. We will start delivering to the rest of India soon.' },
];

/* ------------------------------------------------------------------ company */
export const company = {
  marketedBy: {
    title: 'Marketed by',
    name: 'Vedik Nutra (OPC) Pvt. Ltd.',
    address: 'FL-602, Swarnvilla-1, Opp. Swarsangini, Vesu, Surat, Chorasi, SMC, Gujarat 395007',
    fssai: '10726997001000',
  },
  manufacturedBy: {
    title: 'Manufactured by',
    name: 'S. B. Biotech Herbals Pvt. Ltd.',
    address: '16, G.I.D.C., Kabilpore, Navsari-396424 (Guj.), India',
    fssai: '10718015000161',
  },
} as const;

export const contact = {
  email: 'contact@vedikcare.in',
  emailAlt: 'info.vedikcare@gmail.com',
  person: { name: 'Sakshi Singla', role: 'Founder, VedikCare' },
  city: 'Surat, Gujarat',
} as const;

export const trust = [
  'Secure payments by Razorpay',
  'UPI · Cards · Netbanking',
  '100% vegetarian',
  'FSSAI licensed',
  'Made in Bharat',
] as const;

export const delivery = {
  region: 'Gujarat',
  onlyGujarat: 'For now we deliver only within Gujarat.',
  items: [
    { icon: 'lock' as IconName, title: 'Secure checkout', text: 'Pay online with UPI, cards or netbanking through Razorpay and delivery is free — we never see or store your card details. Or pay cash on delivery for ₹100 extra per order.' },
    { icon: 'receipt' as IconName, title: 'Invoice by email', text: 'Every order comes with an invoice, emailed to you as soon as your payment goes through.' },
    { icon: 'truck' as IconName, title: 'Order updates', text: 'Every order gets a confirmation email with a link to follow its status and download the invoice.' },
  ],
  dispatch: 'We pack and hand your order to the courier within 1–2 business days of payment. Delivery usually takes 1–5 business days after dispatch.',
};

export const announcements = [
  'Free delivery on every prepaid order',
  'Now delivering across Gujarat',
  'Cash on delivery available · ₹100 per order',
] as const;

/* -------------------------------------------------------------------- routes */
export const policies = {
  shipping: '/shipping-policy',
  refund: '/refund-policy',
  privacy: '/privacy-policy',
  terms: '/terms',
} as const;

export const seo = {
  title: 'VedikCare Protein Powder – Chocolate | One sachet. One perfect shake.',
  description:
    'VedikCare chocolate protein powder in single-serve 36 g sachets: 24 g protein, zero added sugar, no artificial sweeteners, no fillers. Plant and dairy proteins with Indian botanicals and a probiotic (1 billion CFU).',
  locale: 'en_IN',
} as const;
