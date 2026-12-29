export type LaunchProduct = {
  handle: string;
  title: string;
  category: 'RC racing' | 'Anime & cosplay';
  kicker: string;
  description: string;
  images: {src: string; label: string}[];
  features: {title: string; text: string}[];
  specs: [string, string][];
  marketplace?: string;
};

export const launchProducts: LaunchProduct[] = [
  {
    handle: 'f1-remote-control-car',
    title: 'F1 RC Racer',
    category: 'RC racing',
    kicker: 'Your room. Your race circuit.',
    description: 'The low-slung silhouette. The oversized rear wing. The little details that make you look twice. Bring a little race-day energy off the screen and into your hands.',
    images: [
      {src: '/products/launch/f1-red.png', label: 'Red racer with handheld remote'},
      {src: '/products/launch/f1-teal.png', label: 'Teal racer with handheld remote'},
      {src: '/products/launch/f1-detail.jpg', label: 'Teal racer dimensions'},
    ],
    features: [
      {title: 'Race-day character.', text: 'Open wheels, a sculpted nose and that unmistakable rear wing. A miniature with a big personality.'},
      {title: 'Put the phone down.', text: 'Pick up the handheld remote and make the next lap yours.'},
      {title: 'Pick your racing colours.', text: 'Discover the red and teal finishes in the gallery. Launch availability will be confirmed when ordering opens.'},
    ],
    specs: [['Category', 'Remote-control toy car'], ['Finishes shown', 'Red / Teal'], ['Controller', 'Handheld remote'], ['Price & availability', 'Announced at launch']],
  },
  {
    handle: 'neon-blade-x1',
    title: 'NEON-BLADE X1',
    category: 'Anime & cosplay',
    kicker: 'Main-character energy. Switched on.',
    description: 'Meet the light-up katana made for your next cosplay look and display setup. A luminous blade, a striking hilt and a whole spectrum of colour.',
    images: [
      {src: '/products/launch/neon-blade.jpg', label: 'Neon Blade X1 light-up katana'},
      {src: '/products/launch/neon-detail.jpg', label: 'Neon Blade X1 colour and charging details'},
    ],
    features: [
      {title: 'Find your colour.', text: 'Multiple RGB light modes give your setup a different mood at the touch of a button.'},
      {title: 'Recharge. Repeat.', text: 'Built-in rechargeable battery with USB-C charging. Less swapping batteries, more time in character.'},
      {title: 'The finishing touch.', text: 'A plastic light-up cosplay prop with an angular hilt and illuminated blade. Made to complete the look.'},
    ],
    specs: [['Product', 'NEON-BLADE X1'], ['Type', 'Plastic light-up toy / cosplay prop'], ['Lighting', 'Multicolour LED'], ['Charging', 'USB-C rechargeable'], ['Assembly', 'Not required']],
    marketplace: 'https://www.flipkart.com/nexgen-neon-blade-x1-maces-swords/p/itmb99d4402f1cdf?pid=TWPHKXS53Q3PXHNZ',
  },
];

export function getLaunchProduct(handle: string | undefined) {
  return launchProducts.find((product) => product.handle === handle);
}