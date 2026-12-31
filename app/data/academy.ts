/**
 * Everything that names the academy or describes the gift lives in this file, so
 * the world can be rebranded without touching layout.
 *
 * To change the public URL, rename app/routes/lanternmere.tsx and update `giftPath`.
 * A test checks that the two agree.
 */
export const giftPath = '/lanternmere';

/** Keep false until the URL and academy name are cleared for public use. */
export const clearedForIndexing = false;

export const academy = {
  name: 'Lanternmere Academy',
  shortName: 'Lanternmere',
  subject: 'Academy of Extraordinary Arts',
  motto: 'Lucem sequere',
  mottoMeaning: 'Follow the light',
  registrar: {
    signature: 'Linnet Ashgrove',
    role: 'Keeper of Admissions',
  },
  head: {
    signature: 'Ambrose Tallow',
    role: 'Keeper of the Lamp',
  },
};

/** The letter's printed wording. Names and addresses are filled in by hand. */
export const letterText = {
  welcome: `We are delighted to inform you that a place has been kept for you at ${academy.name}.`,
  enclosed:
    'Your wand is enclosed. It throws real fire, so kindly read the instructions before feeling brave.',
  nominated: 'Your name was put forward by',
  stranger: 'someone close to you',
  withoutMessage: 'who says they knew all along.',
  withMessage: 'who adds:',
  close: 'Yours by candlelight,',
};

/** The certificate's wording. The register number follows the last word of `body`. */
export const certificateText = {
  title: 'Certificate of Admission',
  opening: 'Let it be known that',
  body: `having shown curiosity, nerve and a steady wand arm, is admitted to ${academy.name} and entered in its Register as No.`,
  nominated: 'Put forward by',
  stranger: 'someone who knew all along',
};

/** Offered to anyone who cannot think where the letter should find someone. */
export const places = [
  'The Room at the End of the Hall',
  'The Good End of the Sofa',
  'The Top Bunk, Left-Hand Side',
  'The Desk by the Window',
  'The Kitchen, After Midnight',
  'The Chair Nobody Else May Use',
];

export type Spell = {
  id:
    | 'light'
    | 'fire'
    | 'hush'
    | 'mend'
    | 'keys'
    | 'grow'
    | 'sky'
    | 'sleep'
    | 'truth'
    | 'shadow'
    | 'bread'
    | 'time';
  words: string;
  meaning: string;
  /** Printed on the back of the card. */
  doing: string;
};

/** The academy's own spells, in real Latin, each with something to act out. */
export const spells: Spell[] = [
  {
    id: 'light',
    words: 'Lux, veni',
    meaning: 'Light, come',
    doing:
      'Say it a heartbeat before somebody switches on the lamp. Accept the applause.',
  },
  {
    id: 'fire',
    words: 'Ignem mitto',
    meaning: 'I send fire',
    doing:
      'Only with the wand, only into open space, and only with an adult in charge.',
  },
  {
    id: 'hush',
    words: 'Tace paulum',
    meaning: 'Hush, for a little while',
    doing: 'One finger to your lips. Works on about one uncle in three.',
  },
  {
    id: 'mend',
    words: 'Fracta iungo',
    meaning: 'I mend what is broken',
    doing: 'Say it over the torn page, then reach for the sticky tape.',
  },
  {
    id: 'keys',
    words: 'Claves, redite',
    meaning: 'Keys, come back',
    doing: 'Say it three times while checking your other pocket.',
  },
  {
    id: 'grow',
    words: 'Cresce, parva',
    meaning: 'Grow, little one',
    doing: 'Whisper it to a houseplant every morning. Water also helps.',
  },
  {
    id: 'sky',
    words: 'Nubes, abite',
    meaning: 'Clouds, go away',
    doing: 'Face the window, arms wide. Allow up to three working days.',
  },
  {
    id: 'sleep',
    words: 'Somne, descende',
    meaning: 'Sleep, come down',
    doing:
      'Lower the lights and your voice together. Yawn first, so they follow.',
  },
  {
    id: 'truth',
    words: 'Veritas, exi',
    meaning: 'Truth, come out',
    doing:
      'Hold a steady look and say nothing for ten seconds. Somebody will confess.',
  },
  {
    id: 'shadow',
    words: 'Umbra, sequere',
    meaning: 'Shadow, follow me',
    doing: 'Walk past a lamp and look behind you. It has never failed.',
  },
  {
    id: 'bread',
    words: 'Panis, calesce',
    meaning: 'Bread, grow warm',
    doing:
      'Say it to the toaster and wait. Butter is the second half of the spell.',
  },
  {
    id: 'time',
    words: 'Tempus, mane',
    meaning: 'Time, stay',
    doing:
      'For Sunday evenings. Put the phones away first, or it will not take.',
  },
];

/** How many of the cards go in each box. Whoever packs it picks them at random. */
export const cardsPacked = 4;

/** The spell that goes with the wand. */
export const fireSpell = spells.find((spell) => spell.id === 'fire')!;

export const gift = {
  /** Publish a Shopify product with this handle and the page starts selling it. */
  handle: 'magical-gift-experience',
  title: 'The Magical Gift Experience',
  /** Shown only while no product is published. Shopify's price always wins. */
  plannedPrice: {amount: '2499', currencyCode: 'INR'},
  maxQuantity: 10,
};

export type GiftItem = {
  id: 'wand' | 'letter' | 'envelope' | 'certificate' | 'spells' | 'box';
  name: string;
  line: string;
  /** A few words shown beside the name where the gift is bought. */
  note?: string;
  /** False keeps it off the page completely until it ships in every box. */
  packed: boolean;
};

const items: GiftItem[] = [
  {
    id: 'wand',
    name: 'The Magical Wand',
    line: 'Load it with flash paper, press the trigger and it throws a ball of real fire. A USB charging cable is included. Flash paper is not. An adult always needs to be in charge.',
    note: 'With USB cable. Flash paper not included',
    packed: true,
  },
  {
    id: 'letter',
    name: 'The Personalised Acceptance Letter',
    line: 'Addressed to them by name, in the exact spot you choose, with a few words from you.',
    packed: true,
  },
  {
    id: 'envelope',
    name: 'The Sealed Academy Envelope',
    line: 'Closed with a wax-style seal, for that one good moment before it opens.',
    packed: true,
  },
  {
    id: 'certificate',
    name: 'The Certificate of Admission',
    line: 'A second sheet to frame, with their name, their number in the Register and the academy seal.',
    packed: false,
  },
  {
    id: 'spells',
    name: 'The Spell Cards',
    line: `Original spells in real Latin, each with something to do as you say it. Your box holds ${cardsPacked} of the ${spells.length} cards, picked at random.`,
    note: `${cardsPacked} of ${spells.length}, picked at random`,
    packed: true,
  },
  {
    id: 'box',
    name: 'The Magical Gift Box',
    line: 'One presentation box holds all of it, in black or navy. You will not need wrapping paper.',
    packed: true,
  },
];

/** What the page shows and promises. Everything here has to be in every box. */
export const contents = items.filter(({packed}) => packed);

export const isPacked = (id: GiftItem['id']) =>
  contents.some((item) => item.id === id);

/** How the wand is fired. Check this against the instructions supplied with it. */
export const firing = [
  {
    title: 'Load it',
    text: 'Twist a small piece of flash paper and push it into the open tip.',
  },
  {
    title: 'Aim it',
    text: 'Arm out, pointed at open space. Nobody in front of it, and nothing nearby that burns.',
  },
  {
    title: 'Press the trigger',
    text: 'It is a small button on the grip. The paper catches and flies out as a ball of fire, gone in a blink.',
  },
];

/**
 * Flash paper is made of nitrocellulose, which PESO lists as an explosive. Keep it
 * out of the box unless PESO has approved it. If that changes, also update the wand
 * in `items`, the page copy that says it is not included, and the Shopify product.
 */
export const flashPaper =
  'No. The wand needs flash paper to throw fire, so you will have to get some separately. We do not sell it.';

/**
 * Mirrors the shipping and refund policies published in Shopify. Shown only when
 * those policies exist. Update both together.
 */
export const service = {
  freeShippingFrom: 999,
  delivery:
    'Products are generally dispatched within 2 business days, and delivery is estimated at 3–4 business days after that. These are estimates, not guaranteed dates.',
  damage:
    'Email us within 3 days of delivery with your order number and photos if you have them. For accepted claims we arrange collection and cover the return shipping.',
};

export const support = {
  email: 'toys.nexgen@gmail.com',
  address: 'Nexgen Toys, C block, GurgoanOne, sector 84',
  /** No account URL has been supplied yet. The footer link appears once it is set. */
  instagram: '',
};

/** Real, verified customer reviews only. The section adapts when this has entries. */
export const reviews: {quote: string; name: string; detail?: string}[] = [];

export const seo = {
  title: 'Magical Gift Experience | Personalised Wand Gift Box – NexGen Toys',
  description:
    'Give someone a wand that throws real fire, with an acceptance letter written to them by name, in a gift box they will never forget opening.',
  socialTitle: 'Some Invitations Change Everything.',
  imageAlt:
    'A dark academy on an island at midnight, one window lit gold and reflected across a still lake.',
};
