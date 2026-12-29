export type LetterDraft = {recipient: string; sender: string; message: string};
export type LetterField = keyof LetterDraft;
export type LetterErrors = Partial<Record<LetterField, string>>;

export const emptyLetter: LetterDraft = {
  recipient: '',
  sender: '',
  message: '',
};

export const letterLimits: Record<LetterField, number> = {
  recipient: 40,
  sender: 40,
  message: 200,
};

const maxMessageLines = 6;

/**
 * The preview promises "what you see is what we print", so only characters the
 * letter's typefaces can draw are accepted: Latin letters, digits, punctuation.
 */
const printable =
  /^[\p{Script=Latin}\p{Mark}\d\s.,;:!?'"\u2018\u2019\u201c\u201d()&/+\-\u2013\u2014\u2026]*$/u;

const oneLine = (value: string) =>
  value.normalize('NFC').replace(/\s+/g, ' ').trim();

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
  const text = (field: LetterField) => {
    const value = form.get(field);
    return typeof value === 'string' ? value : '';
  };
  return normaliseLetter({
    recipient: text('recipient'),
    sender: text('sender'),
    message: text('message'),
  });
}

export function readQuantity(form: FormData, max: number): number {
  const quantity = Number(form.get('quantity') ?? 1);
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(max, Math.max(1, Math.trunc(quantity)));
}

/** Line attributes appear in the bag, at Shopify checkout and on the order. */
export function letterAttributes(letter: LetterDraft) {
  return [
    {key: 'Letter to', value: letter.recipient},
    {key: 'Signed by', value: letter.sender},
    ...(letter.message ? [{key: 'Message', value: letter.message}] : []),
  ];
}
