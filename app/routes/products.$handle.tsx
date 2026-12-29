import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/products.$handle';
import {getSelectedProductOptions} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {ShopProduct} from '~/components/ShopProduct';
import {gift, giftPath} from '~/data/academy';

export const meta: Route.MetaFunction = ({data}) => {
  const product = data?.product;
  return [
    {
      title: `${product?.seo.title || product?.title || 'Product'} | NexGen Toys`,
    },
    {
      name: 'description',
      content:
        product?.seo.description || product?.description.slice(0, 160) || '',
    },
    {property: 'og:title', content: product?.title ?? 'NexGen Toys'},
    {
      property: 'og:description',
      content:
        product?.seo.description || product?.description.slice(0, 160) || '',
    },
    {property: 'og:type', content: 'product'},
    ...(product?.images.nodes[0]
      ? [{property: 'og:image', content: product.images.nodes[0].url}]
      : []),
    {
      tagName: 'link',
      rel: 'canonical',
      href: data?.url ?? '',
    },
    ...(product
      ? [
          {
            'script:ld+json': {
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.title,
              description: product.description,
              image: product.images.nodes.map((image) => image.url),
              url: data?.url,
            },
          },
        ]
      : []),
  ];
};

export async function loader(args: Route.LoaderArgs) {
  return loadCriticalData(args);
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  // This gift needs its letter written before it can be bought.
  if (handle === gift.handle) throw redirect(giftPath);

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {
    product,
    url: `${new URL(request.url).origin}/products/${product.handle}`,
  };
}

export default function Product() {
  const data = useLoaderData<typeof loader>();
  if (!data.product) throw new Response('Product not found', {status: 404});
  return <ShopProduct key={data.product.handle} product={data.product} />;
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    tags
    productType
    images(first: 30) { nodes { url altText width height } }
    media(first: 20) { nodes { __typename ... on Video { id sources { url mimeType } } } }
    age: metafield(namespace: "custom", key: "recommended_age") { value }
    specifications: metafield(namespace: "custom", key: "specifications") { value }
    included: metafield(namespace: "custom", key: "box_contents") { value }
    safety: metafield(namespace: "custom", key: "safety_information") { value }
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;
