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
  nameLines: ['The Academy of', 'Extraordinary Arts'],
  office: 'Office of Admissions',
  motto: 'Lucem sequere',
  mottoMeaning: 'Follow the light',
};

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
};

/** Remove an item here if it does not ship in the final bundle. */
export const contents: GiftItem[] = [
  {
    id: 'wand',
    name: 'The Magical Wand',
    line: 'The heart of the gift. It makes a fire-like effect, so an adult always needs to be there.',
  },
  {
    id: 'letter',
    name: 'The Personalised Acceptance Letter',
    line: 'Their name at the top, yours at the bottom, and whatever you want to say in between.',
  },
  {
    id: 'envelope',
    name: 'The Sealed Academy Envelope',
    line: 'Closed with a wax-style seal, for that one good moment before it opens.',
  },
  {
    id: 'spells',
    name: 'The Spell Collection',
    line: 'Illustrated cards of original spells to learn, perform and argue over.',
  },
  {
    id: 'box',
    name: 'The Magical Gift Box',
    line: 'One presentation box holds all of it. You will not need wrapping paper.',
  },
];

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
    'Give someone an unforgettable magical surprise with a personalised acceptance letter, magical wand and beautifully presented gift box.',
  socialTitle: 'Some Invitations Change Everything.',
  imageAlt:
    'A dark academy on an island at midnight, one window lit gold and reflected across a still lake.',
};
