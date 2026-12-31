import {useLoaderData} from 'react-router';
import type {Route} from './+types/lanternmere';
import {AcademyPage} from '~/components/academy/AcademyPage';
import {clearedForIndexing, gift, giftPath, seo} from '~/data/academy';
import {loadGift, submitGift} from '~/lib/gift';
import displayFont from '~/assets/academy/fonts/fell-french-canon.woff2';
import socialImage from '~/assets/academy/social.jpg';
import academyStyles from '~/styles/academy.css?url';

export const handle = {
  standalone: true,
  themeColor: '#0b1020',
  noindex: !clearedForIndexing,
};

export const links: Route.LinksFunction = () => [
  {rel: 'stylesheet', href: academyStyles},
  {
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    href: displayFont,
    crossOrigin: 'anonymous',
  },
];

export const meta: Route.MetaFunction = ({data}) => {
  const url = data?.url ?? giftPath;
  const image = new URL(socialImage, data?.url ?? 'https://nexgentoys.in').href;
  const product = data?.product;
  const variant = product?.selectedOrFirstAvailableVariant;
  return [
    {title: seo.title},
    {name: 'description', content: seo.description},
    {property: 'og:type', content: product ? 'product' : 'website'},
    {property: 'og:title', content: seo.socialTitle},
    {property: 'og:description', content: seo.description},
    {property: 'og:url', content: url},
    {property: 'og:image', content: image},
    {property: 'og:image:width', content: '1200'},
    {property: 'og:image:height', content: '630'},
    {property: 'og:image:alt', content: seo.imageAlt},
    {name: 'twitter:title', content: seo.socialTitle},
    {name: 'twitter:description', content: seo.description},
    {name: 'twitter:image', content: image},
    ...(product && variant
      ? [
          {
            'script:ld+json': {
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.title,
              description: product.description || seo.description,
              ...(product.images.nodes.length
                ? {image: product.images.nodes.map((node) => node.url)}
                : {}),
              ...(variant.sku ? {sku: variant.sku} : {}),
              brand: {'@type': 'Brand', name: 'NexGen Toys'},
              offers: {
                '@type': 'Offer',
                url,
                price: variant.price.amount,
                priceCurrency: variant.price.currencyCode,
                availability: variant.availableForSale
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              },
            },
          },
        ]
      : []),
  ];
};

export async function loader({request, context}: Route.LoaderArgs) {
  const url = `${new URL(request.url).origin}${giftPath}`;
  try {
    return {url, product: await loadGift(context.storefront), reachable: true};
  } catch (error) {
    console.error(`Could not load ${gift.handle}`, error);
    return {url, product: null, reachable: false};
  }
}

export async function action({request, context}: Route.ActionArgs) {
  return submitGift(request, context);
}

export default function Academy() {
  const {url, product, reachable} = useLoaderData<typeof loader>();
  return <AcademyPage url={url} product={product} reachable={reachable} />;
}
