export type LetterDraft = {
  recipient: string;
  sender: string;
  /** The exact spot the letter finds them, such as a room or a favourite chair. */
  place: string;
  street: string;
  town: string;
  message: string;
};
export type LetterField = keyof LetterDraft;
export type LetterErrors = Partial<Record<LetterField, string>>;

export const emptyLetter: LetterDraft = {
  recipient: '',
  sender: '',
  place: '',
  street: '',
  town: '',
  message: '',
};

export const letterFields = Object.keys(emptyLetter) as LetterField[];

export const letterLimits: Record<LetterField, number> = {
  recipient: 40,
  sender: 40,
  place: 44,
  street: 44,
  town: 32,
  message: 200,
};

const maxMessageLines = 6;

/**
 * The preview promises "what you see is what we print", so only characters the
 * letter's typefaces can draw are accepted: Latin letters, digits, punctuation.
 */
const printable =
  /^[\p{Script=Latin}\p{Mark}\d\s.,;:!?'"\u2018\u2019\u201c\u201d()&/+#\-\u2013\u2014\u2026]*$/u;

/** The letter adds its own comma after each line of the address. */
const oneLine = (value: string) =>
  value
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[\s,]+$/, '')
    .trim();

const manyLines = (value: string) =>
  value
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();

export function normaliseLetter(draft: LetterDraft): LetterDraft {
  return {
    recipient: oneLine(draft.recipient),
    sender: oneLine(draft.sender),
    place: oneLine(draft.place),
    street: oneLine(draft.street),
    town: oneLine(draft.town),
    message: manyLines(draft.message),
  };
}

export function validateLetter(letter: LetterDraft): LetterErrors {
  const errors: LetterErrors = {};
  const names = [
    ['recipient', 'Add the name of the person receiving this.'],
    ['sender', 'Add your name, so they know who it is from.'],
  ] as const;

  for (const [field, missing] of names) {
    const value = letter[field];
    if (!value) errors[field] = missing;
    else if (value.length > letterLimits[field])
      errors[field] = `Keep the name to ${letterLimits[field]} characters.`;
    else if (!printable.test(value))
      errors[field] =
        'We can only print English letters, numbers and punctuation in the name.';
    else if (!/\p{Letter}/u.test(value))
      errors[field] = 'A name needs at least one letter.';
  }

  for (const field of ['place', 'street', 'town'] as const) {
    if (letter[field].length > letterLimits[field])
      errors[field] = `Keep this to ${letterLimits[field]} characters.`;
    else if (!printable.test(letter[field]))
      errors[field] =
        'We can only print English letters, numbers and punctuation.';
  }

  if (letter.message.length > letterLimits.message)
    errors.message = `Keep your message to ${letterLimits.message} characters.`;
  else if (letter.message.split('\n').length > maxMessageLines)
    errors.message = `Keep your message to ${maxMessageLines} lines so it fits the letter.`;
  else if (!printable.test(letter.message))
    errors.message =
      'We can only print English letters, numbers and punctuation. Please remove emoji and symbols.';

  return errors;
}

export function readLetter(form: FormData): LetterDraft {
  const letter = {...emptyLetter};
  for (const field of letterFields) {
    const value = form.get(field);
    if (typeof value === 'string') letter[field] = value;
  }
  return normaliseLetter(letter);
}

/**
 * Who the letter is addressed to, line by line. Until somebody has written it, it
 * finds whoever is reading, where they are, at the moment they opened it.
 */
export function addressLines(draft: LetterDraft, openedAt?: string) {
  const {recipient, place, street, town} = normaliseLetter(draft);
  const lines: [LetterField, string][] =
    recipient || place || street || town
      ? [
          ['recipient', recipient || 'You'],
          ['place', place],
          ['street', street],
          ['town', town],
        ]
      : [
          ['recipient', 'You'],
          ['place', 'Exactly Where You Are Now'],
          ['street', openedAt ? `At ${openedAt}` : ''],
        ];
  return lines.filter(([, text]) => text);
}

const numbers =
  'Twelve One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty'.split(
    ' ',
  );

/** The time as the academy would write it, such as "Twelve Minutes to Ten". */
export function timeInWords(date: Date): string {
  const minutes = date.getMinutes();
  const hour = numbers[date.getHours() % 12];
  if (minutes === 0) return `${hour} O\u2019Clock`;

  const past = minutes <= 30;
  const count = past ? minutes : 60 - minutes;
  const spelled = count > 20 ? `Twenty-${numbers[count - 20]}` : numbers[count];
  const amount =
    count === 30
      ? 'Half'
      : count === 15
        ? 'a Quarter'
        : `${spelled} ${count === 1 ? 'Minute' : 'Minutes'}`;
  return past
    ? `${amount} Past ${hour}`
    : `${amount} to ${numbers[(date.getHours() + 1) % 12]}`;
}

/** One name always gets the same number, so the page and the print agree. */
export function registerNumber(recipient: string): number {
  let sum = 0;
  for (const character of oneLine(recipient).toLowerCase() || 'you')
    sum = (sum * 31 + character.codePointAt(0)!) % 8999;
  return 1000 + sum;
}

export function readQuantity(form: FormData, max: number): number {
  const quantity = Number(form.get('quantity') ?? 1);
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(max, Math.max(1, Math.trunc(quantity)));
}

/** Line attributes appear in the bag, at Shopify checkout and on the order. */
export function letterAttributes(letter: LetterDraft) {
  const labels: [string, LetterField][] = [
    ['Letter to', 'recipient'],
    ['Found at', 'place'],
    ['Street', 'street'],
    ['Town', 'town'],
    ['From', 'sender'],
    ['Message', 'message'],
  ];
  return [
    ...labels
      .filter(([, field]) => letter[field])
      .map(([key, field]) => ({key, value: letter[field]})),
    {key: 'Register no.', value: String(registerNumber(letter.recipient))},
  ];
}
