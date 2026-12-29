import type {Storefront} from '@shopify/hydrogen';
import type {DiscoveryCatalogQuery} from 'storefrontapi.generated';

export type ShopMoney = {amount: string; currencyCode: string};
export type ShopImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};
export type DiscoveryProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  createdAt: string;
  featuredImage?: ShopImage | null;
  priceRange: {minVariantPrice: ShopMoney; maxVariantPrice: ShopMoney};
  age?: {value: string} | null;
  selectedOrFirstAvailableVariant?: {
    id: string;
    availableForSale: boolean;
    price: ShopMoney;
    compareAtPrice?: ShopMoney | null;
  } | null;
  variants: {nodes: {id: string}[]};
};

export const categories = [
  {
    id: 'rc',
    title: 'RC garage',
    short: 'RC vehicles',
    line: 'Make room for one more lap.',
    match: /\brc\b|remote.control/i,
  },
  {
    id: 'build',
    title: 'Curious minds',
    short: 'Build & learn',
    line: 'A good day starts with a little curiosity.',
    match: /science|dinosaur|studybook|stem|puzzle/i,
  },
  {
    id: 'outdoor',
    title: 'Outside hours',
    short: 'Outdoor play',
    line: 'Take the fun out into the open.',
    match: /scooter|tennis|bubble/i,
  },
  {
    id: 'games',
    title: 'One more round',
    short: 'Games',
    line: 'For friendly rivals and high-score chasers.',
    match: /game|gaming|console|fish/i,
  },
  {
    id: 'music',
    title: 'Little discoveries',
    short: 'Music & movement',
    line: 'Sounds, movement, and something to smile about.',
    match: /musical|cactus|robot|piano/i,
  },
  {
    id: 'action',
    title: 'Action station',
    short: 'Action toys',
    line: 'Something for the next play session.',
    match: /blaster|shooter|sword|cosplay|figure|anime/i,
  },
];

export function categoryFor(
  product: Pick<DiscoveryProduct, 'title' | 'tags' | 'productType'>,
) {
  return categories.find((category) =>
    category.match.test(
      `${product.title} ${product.productType} ${product.tags.join(' ')}`,
    ),
  );
}

export function money(value: ShopMoney) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: value.currencyCode,
    maximumFractionDigits: Number(value.amount) % 1 ? 2 : 0,
  }).format(Number(value.amount));
}

export function imageUrl(image: ShopImage, width: number) {
  const url = new URL(image.url);
  url.searchParams.set('width', String(width));
  return url.toString();
}

export function matchesProduct(product: DiscoveryProduct, query: string) {
  const intent = searchIntent(query);
  const age = recommendedAge(product);
  if (
    intent.age !== undefined &&
    (age?.minimumYears === undefined || age.minimumYears > intent.age)
  )
    return false;
  if (
    intent.budget !== undefined &&
    Number(product.priceRange.minVariantPrice.amount) >= intent.budget
  )
    return false;
  const text =
    `${product.title} ${product.description} ${product.tags.join(' ')} ${categoryFor(product)?.short ?? ''}`.toLowerCase();
  return intent.terms
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (word) =>
        text.includes(word) ||
        (word.length > 3 &&
          word.endsWith('s') &&
          text.includes(word.slice(0, -1))),
    );
}

export function recommendedAge(
  product: Pick<DiscoveryProduct, 'description' | 'age'>,
) {
  if (product.age?.value) {
    const minimum = product.age.value.match(
      /^(\d+(?:\.\d+)?)\s*\+(?:\s*years?)?$/i,
    );
    return {
      label: product.age.value,
      minimumYears: minimum ? Number(minimum[1]) : undefined,
    };
  }
  const listed = product.description.match(
    /\b(?:aged?|ages)\s+(\d+(?:\.\d+)?)\s*(?:\+\s*years?|(?:years?\s*)?and\s+above)\b/i,
  );
  if (listed)
    return {label: `${listed[1]}+ years`, minimumYears: Number(listed[1])};
  if (/\bfor infants from birth onwards\b/i.test(product.description))
    return {label: 'From birth', minimumYears: 0};
  return undefined;
}

export function searchIntent(query: string) {
  const ageMatch = query.match(
    /\b(\d+(?:\.\d+)?)\s*(?:year[ -]?old|years?\s+old|years?)\b/i,
  );
  const budgetMatch = query.match(
    /\b(?:under|below)\s*(?:\u20b9|rs\.?\s*)?(\d[\d,]*)/i,
  );
  const terms = query
    .replace(ageMatch?.[0] ?? /$^/, '')
    .replace(budgetMatch?.[0] ?? /$^/, '')
    .replace(/\b(?:birthday|gifts?|presents?|for|a|an|the)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    terms,
    age: ageMatch ? Number(ageMatch[1]) : undefined,
    budget: budgetMatch
      ? Number(budgetMatch[1].replaceAll(',', ''))
      : undefined,
  };
}

export function productHighlights(
  product: Pick<DiscoveryProduct, 'title' | 'description'>,
) {
  const text = `${product.title} ${product.description}`;
  const facts = [
    {label: 'Scale', value: text.match(/\b1\s*:\s*\d+\b/)?.[0]},
    {label: 'Control', value: text.match(/\b2\.4\s*G(?:Hz)?\b/i)?.[0]},
    {label: 'Drive', value: text.match(/\b4WD\b/i)?.[0]},
    {
      label: 'Charging',
      value: text.match(
        /\b(?:USB-C|Type-C)(?:\s+(?:fast\s+)?charging)?\b/i,
      )?.[0],
    },
    {
      label: 'Display',
      value: text.match(/\b\d+(?:\.\d+)?-inch\s+(?:color\s+)?display\b/i)?.[0],
    },
    {
      label: 'Games',
      value: text.match(/\b\d+\s+built-in\s+(?:classic\s+)?games\b/i)?.[0],
    },
  ];
  return facts
    .filter((fact): fact is {label: string; value: string} =>
      Boolean(fact.value),
    )
    .slice(0, 4);
}

export async function loadCatalog(storefront: Storefront) {
  const products: DiscoveryProduct[] = [];
  let cursor: string | null = null;
  let hasNextPage = true;
  while (hasNextPage) {
    const result: DiscoveryCatalogQuery = await storefront.query(
      DISCOVERY_QUERY,
      {variables: {cursor}, cache: storefront.CacheShort()},
    );
    products.push(...result.products.nodes);
    hasNextPage = result.products.pageInfo.hasNextPage;
    cursor = result.products.pageInfo.endCursor ?? null;
  }
  return products;
}

export const DISCOVERY_QUERY = `#graphql
  query DiscoveryCatalog($cursor: String, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 100, after: $cursor, sortKey: TITLE) {
      nodes {
        id handle title description productType tags availableForSale createdAt
        featuredImage { url altText width height }
        age: metafield(namespace: "custom", key: "recommended_age") { value }
        priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
        selectedOrFirstAvailableVariant { id availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } }
        variants(first: 2) { nodes { id } }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
` as const;

export const STORE_DETAILS_QUERY = `#graphql
  query StoreDetails {
    contactPage: page(handle: "contact") { title handle body }
    shop {
      name
      shippingPolicy { title handle body }
      refundPolicy { title handle body }
      privacyPolicy { title handle body }
      termsOfService { title handle body }
    }
  }
` as const;
