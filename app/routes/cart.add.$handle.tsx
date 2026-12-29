import {data, redirect} from 'react-router';
import type {Route} from './+types/cart.add.$handle';
import {gift, giftPath} from '~/data/academy';

const PRODUCT_VARIANT_BY_HANDLE_QUERY = `#graphql
  query ProductFirstVariant($handle: String!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      handle
      selectedOrFirstAvailableVariant {
        id
        availableForSale
      }
    }
  }
` as const;

export async function action({request, context, params}: Route.ActionArgs) {
  if (request.method !== 'POST')
    return data(
      {ok: false, error: 'method-not-allowed'},
      {status: 405, headers: {Allow: 'POST'}},
    );
  const {cart, storefront} = context;
  const handle = params.handle;

  if (!handle) {
    return data({ok: false, error: 'missing-handle'}, {status: 400});
  }
  if (handle === gift.handle) return redirect(giftPath);

  let variant: {id: string; availableForSale: boolean} | null | undefined;

  try {
    const result = await storefront.query(PRODUCT_VARIANT_BY_HANDLE_QUERY, {
      variables: {handle},
    });
    variant = result.product?.selectedOrFirstAvailableVariant;
  } catch {
    return data(
      {
        ok: false,
        error: 'Product availability could not be checked. Please try again.',
      },
      {status: 503},
    );
  }
  if (!variant) {
    return data({ok: false, error: 'variant-not-found', handle}, {status: 404});
  }
  if (!variant.availableForSale)
    return data({ok: false, error: 'This option is sold out.'}, {status: 409});

  const addResult = await cart.addLines([
    {merchandiseId: variant.id, quantity: 1},
  ]);

  const headers = addResult.cart
    ? cart.setCartId(addResult.cart.id)
    : new Headers();
  const ok = Boolean(addResult.cart) && !addResult.errors?.length;
  return data(
    {ok, handle, errors: addResult.errors, warnings: addResult.warnings},
    {status: ok ? 200 : 400, headers},
  );
}

export async function loader() {
  return redirect('/cart');
}
