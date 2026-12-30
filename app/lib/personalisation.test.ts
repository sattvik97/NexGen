import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {
  addressLines,
  emptyLetter,
  letterAttributes,
  letterLimits,
  normaliseLetter,
  readLetter,
  readQuantity,
  registerNumber,
  timeInWords,
  validateLetter,
} from './personalisation.ts';

const letter = {...emptyLetter, recipient: 'Rahul', sender: 'Amit'};

void test('both names are required and nothing else is', () => {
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
      ...letter,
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
      ...emptyLetter,
      recipient: '  Rahul \n Kumar ',
      sender: '\tAmit ',
      message: ' One  line \r\n\r\n\r\n two ',
    }),
    {
      ...emptyLetter,
      recipient: 'Rahul Kumar',
      sender: 'Amit',
      message: 'One line\ntwo',
    },
  );
});

void test('form values are read safely', () => {
  const form = new FormData();
  form.set('recipient', ' Rahul ');
  form.set('sender', new File([], 'not-text'));
  assert.deepEqual(readLetter(form), {...emptyLetter, recipient: 'Rahul'});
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

void test('order details carry every line of the letter and skip empty ones', () => {
  assert.deepEqual(letterAttributes(letter), [
    {key: 'Letter to', value: 'Rahul'},
    {key: 'From', value: 'Amit'},
    {key: 'Register no.', value: String(registerNumber('Rahul'))},
  ]);
  assert.deepEqual(
    letterAttributes({
      ...letter,
      place: 'The Top Bunk, Left-Hand Side',
      street: '12 Lake View Road',
      town: 'Pune',
      message: 'Hello',
    }),
    [
      {key: 'Letter to', value: 'Rahul'},
      {key: 'Found at', value: 'The Top Bunk, Left-Hand Side'},
      {key: 'Street', value: '12 Lake View Road'},
      {key: 'Town', value: 'Pune'},
      {key: 'From', value: 'Amit'},
      {key: 'Message', value: 'Hello'},
      {key: 'Register no.', value: String(registerNumber('Rahul'))},
    ],
  );
});

void test('Indian addresses print, and a comma typed at the end is not doubled', () => {
  const address = {...letter, street: '#12/B, 3rd Cross, M.G. Road, '};
  assert.equal(normaliseLetter(address).street, '#12/B, 3rd Cross, M.G. Road');
  assert.deepEqual(validateLetter(normaliseLetter(address)), {});
  assert.ok(validateLetter({...letter, place: 'a'.repeat(45)}).place);
  assert.ok(validateLetter({...letter, town: '\u092a\u0941\u0923\u0947'}).town);
});

void test('the letter finds its reader until somebody addresses it', () => {
  assert.deepEqual(
    addressLines(emptyLetter, 'Half Past Nine').map(([, line]) => line),
    ['You', 'Exactly Where You Are Now', 'At Half Past Nine'],
  );
  assert.deepEqual(addressLines(emptyLetter).length, 2);
  assert.deepEqual(addressLines({...letter, town: 'Pune'}, 'Half Past Nine'), [
    ['recipient', 'Rahul'],
    ['town', 'Pune'],
  ]);
});

void test('a name keeps its register number, however it is typed', () => {
  const number = registerNumber('Mr. Rahul Sharma');
  assert.equal(registerNumber('  mr.  rahul SHARMA '), number);
  assert.notEqual(registerNumber('Ms. Priya Sharma'), number);
  for (const name of ['', 'A', 'z'.repeat(40), 'Zo\u00eb D\u2019Souza'])
    assert.match(String(registerNumber(name)), /^\d{4}$/);
});

void test('the time is written out in words', () => {
  for (const [hours, minutes, words] of [
    [22, 0, 'Ten O\u2019Clock'],
    [21, 48, 'Twelve Minutes to Ten'],
    [21, 59, 'One Minute to Ten'],
    [9, 1, 'One Minute Past Nine'],
    [9, 15, 'a Quarter Past Nine'],
    [9, 30, 'Half Past Nine'],
    [9, 31, 'Twenty-Nine Minutes to Ten'],
    [9, 45, 'a Quarter to Ten'],
    [0, 20, 'Twenty Minutes Past Twelve'],
    [23, 40, 'Twenty Minutes to Twelve'],
    [12, 55, 'Five Minutes to One'],
  ] as const)
    assert.equal(timeInWords(new Date(2026, 0, 1, hours, minutes)), words);
});
