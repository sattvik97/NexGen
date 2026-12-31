import {strict as assert} from 'node:assert';
import {existsSync} from 'node:fs';
import {test} from 'node:test';
import {
  cardsPacked,
  contents,
  flashPaper,
  giftPath,
  spells,
} from '../data/academy.ts';
import type {CheckoutContext} from './checkout.ts';
import {submitGift, type GiftResult} from './gift.ts';
import {registerNumber} from './personalisation.ts';

const letter = {
  recipient: 'Rahul',
  sender: 'Amit',
  place: 'The Good End of the Sofa',
  message: 'Happy birthday',
};

function fixture(
  options: {
    published?: boolean;
    inStock?: boolean;
    offline?: boolean;
    checkoutOpen?: boolean;
    cartErrors?: {message: string}[];
  } = {},
) {
  const lines: unknown[] = [];
  const context = {
    env: {NEXGEN_STORE_ENABLED: String(options.checkoutOpen ?? false)},
    storefront: {
      CacheNone: () => ({mode: 'no-store'}),
      query: (query: string) => {
        if (options.offline) throw new Error('API unavailable');
        if (query.includes('query StoreDetails'))
          return {
            shop: {
              shippingPolicy: {body: 'Shipping terms'},
              refundPolicy: {body: 'Refund terms'},
            },
          };
        return {
          product:
            options.published === false
              ? null
              : {
                  selectedOrFirstAvailableVariant: {
                    id: 'gid://shopify/ProductVariant/1',
                    availableForSale: options.inStock ?? true,
                  },
                },
        };
      },
    },
    customerAccount: {isLoggedIn: () => false},
    cart: {
      addLines: (added: unknown[]) => {
        lines.push(...added);
        return options.cartErrors
          ? {errors: options.cartErrors}
          : {cart: {id: 'cart-1'}, warnings: []};
      },
      setCartId: (id: string) => new Headers({'Set-Cookie': `cart=${id}`}),
      get: () => ({
        totalQuantity: 1,
        checkoutUrl: 'https://checkout.example.test/cart',
      }),
      updateBuyerIdentity: () => ({cart: {id: 'cart-1'}}),
    },
  } as unknown as CheckoutContext;
  return {context, lines};
}

function request(fields: Record<string, string>) {
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.set(name, value);
  return new Request('https://shop.example.test/gift', {method: 'POST', body});
}

type Outcome = {
  data: GiftResult;
  init: {status?: number; headers?: Headers} | null;
};

void test('an incomplete letter never reaches the cart and comes back intact', async () => {
  const {context, lines} = fixture();
  const {data, init} = (await submitGift(
    request({...letter, sender: ''}),
    context,
  )) as Outcome;
  assert.equal(init?.status, 400);
  assert.ok(data.status === 'invalid' && data.errors.sender);
  assert.equal(data.letter.message, letter.message);
  assert.deepEqual(lines, []);
});

void test('the letter is saved on the real cart line with the cart cookie', async () => {
  const {context, lines} = fixture();
  const {data, init} = (await submitGift(
    request({...letter, quantity: '2', intent: 'bag'}),
    context,
  )) as Outcome;
  assert.equal(data.status, 'added');
  assert.equal(init?.headers?.get('Set-Cookie'), 'cart=cart-1');
  assert.deepEqual(lines, [
    {
      merchandiseId: 'gid://shopify/ProductVariant/1',
      quantity: 2,
      attributes: [
        {key: 'Letter to', value: 'Rahul'},
        {key: 'Found at', value: 'The Good End of the Sofa'},
        {key: 'From', value: 'Amit'},
        {key: 'Message', value: 'Happy birthday'},
        {key: 'Register no.', value: String(registerNumber('Rahul'))},
      ],
    },
  ]);
});

void test('buying straight away opens checkout only when the store allows it', async () => {
  for (const [checkoutOpen, destination] of [
    [true, 'https://checkout.example.test/cart'],
    [false, '/cart'],
  ] as const) {
    const {context, lines} = fixture({checkoutOpen});
    const response = (await submitGift(
      request({...letter, intent: 'checkout'}),
      context,
    )) as Response;
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), destination);
    assert.equal(response.headers.get('Set-Cookie'), 'cart=cart-1');
    assert.equal(lines.length, 1);
  }
});

void test('an unavailable gift is explained and nothing is added', async () => {
  for (const [options, status] of [
    [{published: false}, 409],
    [{inStock: false}, 409],
    [{offline: true}, 503],
  ] as const) {
    const {context, lines} = fixture(options);
    const {data, init} = (await submitGift(
      request(letter),
      context,
    )) as Outcome;
    assert.equal(data.status, 'failed');
    assert.equal(init?.status, status);
    assert.deepEqual(lines, []);
  }
});

void test('a refusal from Shopify is passed on to the customer', async () => {
  const {context} = fixture({cartErrors: [{message: 'Only 1 left'}]});
  const {data} = (await submitGift(request(letter), context)) as Outcome;
  assert.ok(data.status === 'failed' && data.message === 'Only 1 left');
});

void test('the configured gift URL has a matching route file', () => {
  assert.ok(existsSync(`app/routes${giftPath}.tsx`));
});

void test('nobody is told that flash paper comes in the box', () => {
  const wand = contents.find(({id}) => id === 'wand');
  assert.match(wand?.line ?? '', /Flash paper is not\./);
  assert.match(wand?.note ?? '', /Flash paper not included/);
  assert.match(flashPaper, /^No\./);
});

void test('the page says how many spell cards are really in the box', () => {
  const item = contents.find(({id}) => id === 'spells');
  assert.ok(cardsPacked <= spells.length);
  assert.match(item?.line ?? '', new RegExp(`holds ${cardsPacked} of the 12 `));
  assert.match(item?.note ?? '', new RegExp(`^${cardsPacked} of 12,`));
  assert.equal(new Set(spells.map((spell) => spell.words)).size, 12);
  assert.equal(new Set(spells.map((spell) => spell.id)).size, spells.length);
});
