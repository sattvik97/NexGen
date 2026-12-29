import {data, redirect} from 'react-router';
import type {HydrogenRouterContextProvider} from '@shopify/hydrogen';
import type {MagicalGiftQuery} from 'storefrontapi.generated';
import {gift} from '../data/academy.ts';
import {prepareCheckout, type CheckoutContext} from './checkout.ts';
import {
  letterAttributes,
  readLetter,
  readQuantity,
  validateLetter,
  type LetterDraft,
  type LetterErrors,
} from './personalisation.ts';

export type GiftProduct = NonNullable<MagicalGiftQuery['product']>;

/** The letter always comes back, so a submission can never lose what was written. */
export type GiftResult = {letter: LetterDraft} & (
  | {status: 'invalid'; errors: LetterErrors}
  | {status: 'failed'; message: string}
  | {status: 'added'; notes: string[]}
);

type GiftContext = CheckoutContext &
  Pick<HydrogenRouterContextProvider, 'storefront' | 'cart'>;

/** Resolves to null while no product is published under the configured handle. */
export async function loadGift(
  storefront: GiftContext['storefront'],
  cache = storefront.CacheShort(),
): Promise<GiftProduct | null> {
  const {product} = await storefront.query(GIFT_QUERY, {
    variables: {handle: gift.handle},
    cache,
  });
  return product ?? null;
}

/**
 * Validates the letter on the server, looks the variant up by handle so the
 * browser never chooses what is bought, then adds it to the real Shopify cart.
 */
export async function submitGift(request: Request, context: GiftContext) {
  const form = await request.formData();
  const letter = readLetter(form);
  const errors = validateLetter(letter);
  if (Object.keys(errors).length)
    return data<GiftResult>({status: 'invalid', letter, errors}, {status: 400});

  const fail = (message: string, status: number, headers?: Headers) =>
    data<GiftResult>({status: 'failed', letter, message}, {status, headers});

  let product: GiftProduct | null;
  try {
    product = await loadGift(
      context.storefront,
      context.storefront.CacheNone(),
    );
  } catch (error) {
    console.error(error);
    return fail(
      'We could not check availability just now. Your letter is still here, so please try again.',
      503,
    );
  }

  const variant = product?.selectedOrFirstAvailableVariant;
  if (!variant) return fail('This gift is not on sale yet.', 409);
  if (!variant.availableForSale)
    return fail('This gift has just sold out.', 409);

  const added = await context.cart.addLines([
    {
      merchandiseId: variant.id,
      quantity: readQuantity(form, gift.maxQuantity),
      attributes: letterAttributes(letter),
    },
  ]);
  const headers = added.cart
    ? context.cart.setCartId(added.cart.id)
    : new Headers();
  if (!added.cart || added.errors?.length)
    return fail(
      added.errors?.[0]?.message ??
        'We could not add this to your bag. Please try again.',
      400,
      headers,
    );

  if (form.get('intent') === 'checkout') {
    const checkout = await prepareCheckout(context);
    return redirect(
      'checkoutUrl' in checkout ? checkout.checkoutUrl : '/cart',
      {
        status: 303,
        headers,
      },
    );
  }

  return data<GiftResult>(
    {
      status: 'added',
      letter,
      notes: (added.warnings ?? []).map((warning) => warning.message),
    },
    {headers},
  );
}

export const GIFT_QUERY = `#graphql
  query MagicalGift($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      title
      handle
      vendor
      description
      availableForSale
      images(first: 8) { nodes { url altText width height } }
      media(first: 12) {
        nodes {
          __typename
          ... on Video {
            id
            alt
            previewImage { url width height }
            sources { url mimeType }
          }
        }
      }
      age: metafield(namespace: "custom", key: "recommended_age") { value }
      specifications: metafield(namespace: "custom", key: "specifications") { value }
      included: metafield(namespace: "custom", key: "box_contents") { value }
      safety: metafield(namespace: "custom", key: "safety_information") { value }
      selectedOrFirstAvailableVariant {
        id
        title
        sku
        availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
      }
    }
  }
` as const;
