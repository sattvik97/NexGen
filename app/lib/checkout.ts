import type {HydrogenRouterContextProvider} from '@shopify/hydrogen';
import {STORE_DETAILS_QUERY} from './catalog.ts';
import {isStoreEnabled} from './store-mode.ts';

export type CheckoutContext = Pick<
  HydrogenRouterContextProvider,
  'env' | 'storefront' | 'cart' | 'customerAccount'
>;

export async function prepareCheckout(
  context: CheckoutContext,
): Promise<{checkoutUrl: string} | {error: string}> {
  if (!isStoreEnabled(context.env)) {
    return {error: 'Direct checkout is not open yet.'};
  }

  try {
    const {shop} = await context.storefront.query(STORE_DETAILS_QUERY, {
      cache: context.storefront.CacheNone(),
    });
    if (!shop.shippingPolicy?.body.trim() || !shop.refundPolicy?.body.trim()) {
      return {
        error:
          'Delivery and returns information must be available before checkout opens.',
      };
    }

    const currentCart = await context.cart.get();
    if (!currentCart?.totalQuantity) {
      return {error: 'Your bag is empty. Add a product before checkout.'};
    }

    const signedIn = await context.customerAccount.isLoggedIn();
    const result = await context.cart.updateBuyerIdentity({
      countryCode: 'IN',
      ...(signedIn ? {} : {customerAccessToken: null}),
    });
    if (result.errors?.length || !result.cart) {
      return {
        error: 'We could not prepare your bag for checkout. Please try again.',
      };
    }

    const updatedCart = await context.cart.get();
    if (!updatedCart?.totalQuantity || !updatedCart.checkoutUrl) {
      return {
        error: 'Your bag changed or expired. Refresh it before checkout.',
      };
    }
    const checkoutUrl = new URL(updatedCart.checkoutUrl);
    if (checkoutUrl.protocol !== 'https:') {
      return {
        error: 'Secure checkout is temporarily unavailable. Please try again.',
      };
    }
    return {checkoutUrl: checkoutUrl.toString()};
  } catch {
    return {
      error:
        'Checkout is temporarily unavailable. Your bag has not been cleared. Please try again.',
    };
  }
}
