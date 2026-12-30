/**
 * Everything that names the academy or describes the gift lives in this file, so
 * the world can be rebranded without touching layout.
 *
 * To change the public URL, rename app/routes/hogwarts.tsx and update `giftPath`.
 * A test checks that the two agree.
 */
export const giftPath = '/hogwarts';

/** Keep false until the URL and academy name are cleared for public use. */
export const clearedForIndexing = false;

export const academy = {
  name: 'The Academy of Extraordinary Arts',
  motto: 'Lucem sequere',
  mottoMeaning: 'Follow the light',
  registrar: {
    name: 'Professor Linnet Ashgrove',
    signature: 'Linnet Ashgrove',
    role: 'Keeper of Admissions',
  },
  head: 'Ambrose Tallow, Chancellor and Keeper of the Lamp',
};

/** The letter's printed wording. Names and addresses are filled in by hand. */
export const letterText = {
  welcome:
    'We are delighted to inform you that a place has been kept for you at the Academy of Extraordinary Arts.',
  enclosed:
    'Your wand is enclosed. It throws real fire, so kindly read the instructions before feeling brave.',
  nominated: 'Your name was put forward by',
  stranger: 'someone close to you',
  withoutMessage: 'who says they knew all along.',
  withMessage: 'who asked us to add:',
  close: 'Yours by candlelight,',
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

/** The academy's own spell for the wand, in real Latin. */
export const fireSpell = {words: 'Ignem mitto', meaning: 'I send fire'};

export const gift = {
  /** Publish a Shopify product with this handle and the page starts selling it. */
  handle: 'magical-gift-experience',
  title: 'The Magical Gift Experience',
  /** Shown only while no product is published. Shopify's price always wins. */
  plannedPrice: {amount: '2499', currencyCode: 'INR'},
  maxQuantity: 10,
};

export type GiftItem = {
  id: 'wand' | 'letter' | 'envelope' | 'spells' | 'box';
  name: string;
  line: string;
  /** A few words shown beside the name where the gift is bought. */
  note?: string;
};

/** Remove an item here if it does not ship in the final bundle. */
export const contents: GiftItem[] = [
  {
    id: 'wand',
    name: 'The Magical Wand',
    line: 'Press the trigger and it throws a ball of real fire. An adult always needs to be in charge.',
    note: 'Throws real fire',
  },
  {
    id: 'letter',
    name: 'The Personalised Acceptance Letter',
    line: 'Addressed to them by name, in the exact spot you choose, with a few words from you.',
  },
  {
    id: 'envelope',
    name: 'The Sealed Academy Envelope',
    line: 'Closed with a wax-style seal, for that one good moment before it opens.',
  },
  {
    id: 'spells',
    name: 'The Spell Collection',
    line: 'Original spells in real Latin, to learn and say aloud. “Ignem mitto” goes with the fire.',
  },
  {
    id: 'box',
    name: 'The Magical Gift Box',
    line: 'One presentation box holds all of it. You will not need wrapping paper.',
  },
];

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
 * Say whether flash paper comes in the box, how many shots it gives and where to
 * buy more. The question appears on the page once this is filled in.
 */
export const flashPaper = '';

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
