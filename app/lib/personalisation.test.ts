import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {
  emptyLetter,
  letterAttributes,
  letterLimits,
  normaliseLetter,
  readLetter,
  readQuantity,
  validateLetter,
} from './personalisation.ts';

const letter = {recipient: 'Rahul', sender: 'Amit', message: ''};

void test('both names are required and the message is not', () => {
  assert.deepEqual(Object.keys(validateLetter(emptyLetter)), [
    'recipient',
    'sender',
  ]);
  assert.deepEqual(validateLetter(letter), {});
});

void test('limits are enforced on what will be printed', () => {
  const name = 'a'.repeat(letterLimits.recipient);
  assert.deepEqual(validateLetter({...letter, recipient: name}), {});
  assert.ok(validateLetter({...letter, recipient: `${name}a`}).recipient);
  assert.ok(
    validateLetter({...letter, message: 'a'.repeat(letterLimits.message + 1)})
      .message,
  );
  assert.ok(
    validateLetter({...letter, message: 'a\nb\nc\nd\ne\nf\ng'}).message,
  );
});

void test('accented names and curly quotes print, emoji and markup do not', () => {
  assert.deepEqual(
    validateLetter({
      recipient: 'Zoë & D’Souza',
      sender: 'Anaïs-Marie',
      message: 'You’re “magic” (truly) — always…',
    }),
    {},
  );
  assert.ok(validateLetter({...letter, recipient: 'Rahul 🪄'}).recipient);
  assert.ok(validateLetter({...letter, recipient: 'राहुल'}).recipient);
  assert.ok(validateLetter({...letter, sender: '1234'}).sender);
  assert.ok(validateLetter({...letter, message: '<b>hi</b>'}).message);
});

void test('whitespace is tidied without losing line breaks in the message', () => {
  assert.deepEqual(
    normaliseLetter({
      recipient: '  Rahul \n Kumar ',
      sender: '\tAmit ',
      message: ' One  line \r\n\r\n\r\n two ',
    }),
    {recipient: 'Rahul Kumar', sender: 'Amit', message: 'One line\ntwo'},
  );
});

void test('form values are read safely', () => {
  const form = new FormData();
  form.set('recipient', ' Rahul ');
  form.set('sender', new File([], 'not-text'));
  assert.deepEqual(readLetter(form), {
    recipient: 'Rahul',
    sender: '',
    message: '',
  });
  for (const [given, expected] of [
    ['3', 3],
    ['0', 1],
    ['-4', 1],
    ['99', 10],
    ['2.9', 2],
    ['many', 1],
  ] as const) {
    form.set('quantity', given);
    assert.equal(readQuantity(form, 10), expected);
  }
  form.delete('quantity');
  assert.equal(readQuantity(form, 10), 1);
});

void test('order details carry the letter and skip an empty message', () => {
  assert.deepEqual(letterAttributes(letter), [
    {key: 'Letter to', value: 'Rahul'},
    {key: 'Signed by', value: 'Amit'},
  ]);
  assert.deepEqual(letterAttributes({...letter, message: 'Hello'})[2], {
    key: 'Message',
    value: 'Hello',
  });
});
