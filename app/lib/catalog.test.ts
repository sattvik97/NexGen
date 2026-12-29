import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {
  categoryFor,
  matchesProduct,
  recommendedAge,
  searchIntent,
  productHighlights,
  type DiscoveryProduct,
} from './catalog.ts';

const scienceKit: DiscoveryProduct = {
  id: 'test-product',
  handle: 'science-kit',
  title: 'Science Kit',
  description: 'Designed for children aged 8 years and above.',
  tags: [],
  productType: '',
  availableForSale: true,
  createdAt: '2026-01-01',
  variants: {nodes: []},
  priceRange: {
    minVariantPrice: {amount: '750', currencyCode: 'INR'},
    maxVariantPrice: {amount: '750', currencyCode: 'INR'},
  },
};

void test('taxonomy uses actual product text and does not invent a category', () => {
  assert.equal(categoryFor(scienceKit)?.id, 'build');
  assert.equal(
    categoryFor({...scienceKit, title: 'Remote control car'})?.id,
    'rc',
  );
  assert.equal(
    categoryFor({...scienceKit, title: 'Unclassified toy'}),
    undefined,
  );
});

void test('age is taken only from explicit minimum-age wording or merchant metadata', () => {
  assert.deepEqual(recommendedAge(scienceKit), {
    label: '8+ years',
    minimumYears: 8,
  });
  assert.equal(
    recommendedAge({
      ...scienceKit,
      description: 'For boys and girls aged 3+ years.',
    })?.minimumYears,
    3,
  );
  assert.equal(
    recommendedAge({
      ...scienceKit,
      description: 'For children ages 4 and above.',
    })?.minimumYears,
    4,
  );
  assert.equal(
    recommendedAge({
      ...scienceKit,
      description: 'For kids aged 1.5 years and above.',
    })?.minimumYears,
    1.5,
  );
  assert.equal(
    recommendedAge({
      ...scienceKit,
      description: 'For infants from birth onwards.',
    })?.minimumYears,
    0,
  );
  assert.equal(
    recommendedAge({...scienceKit, description: '3 modes. Fun for children.'}),
    undefined,
  );
  assert.equal(
    recommendedAge({...scienceKit, age: {value: '12+'}})?.minimumYears,
    12,
  );
});

void test('product highlights quote listed specifications without filling missing fields', () => {
  assert.deepEqual(productHighlights(scienceKit), []);
  assert.deepEqual(
    productHighlights({
      ...scienceKit,
      title: '1:24 RC car',
      description: '4WD drive with 2.4GHz control and Type-C charging.',
    }),
    [
      {label: 'Scale', value: '1:24'},
      {label: 'Control', value: '2.4GHz'},
      {label: 'Drive', value: '4WD'},
      {label: 'Charging', value: 'Type-C charging'},
    ],
  );
});

void test('natural gift search respects verified age and the exclusive budget', () => {
  assert.equal(matchesProduct(scienceKit, 'gift for 10 year old'), true);
  assert.equal(matchesProduct(scienceKit, 'gift for 6 year old'), false);
  assert.equal(
    matchesProduct(
      {...scienceKit, description: 'Fun for everyone'},
      'gift for 10 year old',
    ),
    false,
  );
  assert.equal(matchesProduct(scienceKit, 'science gifts under 1,000'), true);
  assert.equal(matchesProduct(scienceKit, 'science gift under 750'), false);
  assert.equal(matchesProduct(scienceKit, 'anime'), false);
  assert.deepEqual(searchIntent('birthday gift for 10 year old under 1,000'), {
    terms: '',
    age: 10,
    budget: 1000,
  });
});
