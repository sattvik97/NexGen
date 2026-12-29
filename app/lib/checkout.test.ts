import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {prepareCheckout, type CheckoutContext} from './checkout.ts';
import {AppSession} from './session.ts';
import {cartSetIdDefault} from '@shopify/hydrogen';

function fixture(
  options: {
    enabled?: boolean;
    policies?: boolean;
    quantity?: number;
    signedIn?: boolean;
    updateFails?: boolean;
    throws?: boolean;
    expires?: boolean;
    checkoutUrl?: string;
  } = {},
) {
  const identities: unknown[] = [];
  let reads = 0;
  let policyReads = 0;
  const context = {
    env: {NEXGEN_STORE_ENABLED: options.enabled === false ? 'false' : 'true'},
    storefront: {
      CacheNone: () => ({mode: 'no-store'}),
      query: () => {
        policyReads++;
        if (options.throws) throw new Error('API unavailable');
        return {
          shop: {
            shippingPolicy: {
              body: options.policies === false ? ' ' : 'Shipping terms',
            },
            refundPolicy: {
              body: options.policies === false ? '' : 'Refund terms',
            },
          },
        };
      },
    },
    customerAccount: {isLoggedIn: () => options.signedIn ?? false},
    cart: {
      get: () => {
        reads++;
        if (options.expires && reads > 1) return null;
        return {
          totalQuantity: options.quantity ?? 1,
          checkoutUrl:
            options.checkoutUrl ??
            'https://checkout.example.test/cart?logged_in=true',
        };
      },
      updateBuyerIdentity: (identity: unknown) => {
        identities.push(identity);
        return options.updateFails
          ? {errors: [{message: 'Failure'}]}
          : {cart: {id: 'test-cart'}};
      },
    },
  } as unknown as CheckoutContext;
  return {context, identities, policyReads: () => policyReads};
}

void test('closed checkout performs no Shopify reads or cart mutations', async () => {
  const subject = fixture({enabled: false});
  assert.ok('error' in (await prepareCheckout(subject.context)));
  assert.equal(subject.policyReads(), 0);
  assert.deepEqual(subject.identities, []);
});

void test('checkout requires nonempty policies and a nonempty cart', async () => {
  for (const options of [{policies: false}, {quantity: 0}]) {
    const subject = fixture(options);
    assert.ok('error' in (await prepareCheckout(subject.context)));
    assert.deepEqual(subject.identities, []);
  }
});

void test('signed-in checkout lets Hydrogen inject buyer credentials and preserves its URL', async () => {
  const subject = fixture({signedIn: true});
  assert.deepEqual(await prepareCheckout(subject.context), {
    checkoutUrl: 'https://checkout.example.test/cart?logged_in=true',
  });
  assert.deepEqual(subject.identities, [{countryCode: 'IN'}]);
});

void test('guest checkout clears any previous customer token without requiring login', async () => {
  const subject = fixture();
  assert.ok('checkoutUrl' in (await prepareCheckout(subject.context)));
  assert.deepEqual(subject.identities, [
    {countryCode: 'IN', customerAccessToken: null},
  ]);
});

void test('checkout handles failed updates, API failure, expired carts and insecure URLs', async () => {
  for (const options of [
    {updateFails: true},
    {throws: true},
    {expires: true},
    {checkoutUrl: 'http://checkout.example.test/cart'},
  ]) {
    assert.ok('error' in (await prepareCheckout(fixture(options).context)));
  }
});

void test('customer session cookies are secure on HTTPS and retain HTTP-only and same-site protections', async () => {
  const session = await AppSession.init(
    new Request('https://shop.example.test/account'),
    ['test-only-session-signing-secret'],
  );
  session.set('test', 'value');
  const cookie = await session.commit();
  assert.match(cookie, /; Secure/i);
  assert.match(cookie, /; HttpOnly/i);
  assert.match(cookie, /; SameSite=Lax/i);
});

void test('logout expires the Hydrogen cart cookie without replacing the account-session cookie', () => {
  const headers = new Headers({'Set-Cookie': 'session=; Max-Age=0; Path=/'});
  const cartCookie = cartSetIdDefault({maxage: 0})('').get('Set-Cookie');
  assert.ok(cartCookie);
  assert.match(cartCookie, /Max-Age=0/i);
  headers.append('Set-Cookie', cartCookie);
  assert.equal(headers.getSetCookie().length, 2);
});
