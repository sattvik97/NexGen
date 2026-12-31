import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {Link, useActionData, useFetcher} from 'react-router';
import {ArrowRight, Flame, Minus, Plus} from 'lucide-react';
import {ProductPhoto, useShop} from '~/components/ShopExperience';
import {
  contents,
  gift,
  giftPath,
  isPacked,
  places,
  service,
  support,
} from '~/data/academy';
import {money} from '~/lib/catalog';
import type {GiftProduct, GiftResult} from '~/lib/gift';
import {
  letterLimits,
  readLetter,
  validateLetter,
  type LetterDraft,
  type LetterErrors,
  type LetterField,
} from '~/lib/personalisation';
import {Art} from './Art';
import {CertificateSheet} from './Certificate';
import {LetterSheet} from './Letter';

const fields: {
  name: LetterField;
  label: string;
  hint?: string;
  optional?: boolean;
  /** Shares its row with the field beside it. */
  half?: boolean;
}[] = [
  {
    name: 'recipient',
    label: 'Who is it for?',
    hint: 'With a Mr. or Ms., if you like.',
    half: true,
  },
  {
    name: 'sender',
    label: 'Who is it from?',
    hint: 'The letter names you.',
    half: true,
  },
  {
    name: 'place',
    label: 'Where exactly will it find them?',
    hint: 'A room, a chair, a favourite corner. This address is only for the letter.',
  },
  {name: 'street', label: 'House and street', optional: true, half: true},
  {name: 'town', label: 'Town or city', optional: true, half: true},
  {
    name: 'message',
    label: 'A few words from you',
    hint: 'Added by hand, in ink.',
    optional: true,
  },
];

/** The count stays out of the way until someone is about to reach the limit. */
const nearLimit = 10;

export function GiftForm({
  product,
  reachable,
  draft,
  onDraft,
  onPersonalised,
}: {
  product: GiftProduct | null;
  reachable: boolean;
  draft: LetterDraft;
  onDraft: (draft: LetterDraft) => void;
  onPersonalised: () => void;
}) {
  const {commerceEnabled, storeDetails, contactPage} = useShop();
  const fetcher = useFetcher<GiftResult>();
  const submitted = useActionData<GiftResult>();
  const result = fetcher.data ?? submitted;
  const busy = fetcher.state !== 'idle';

  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<LetterErrors>(
    submitted?.status === 'invalid' ? submitted.errors : {},
  );
  const [active, setActive] = useState<LetterField>();
  const [quantity, setQuantity] = useState(1);
  const [intent, setIntent] = useState<'checkout' | 'bag'>();

  const variant = product?.selectedOrFirstAvailableVariant;
  // The first photo is the plain one the rest of the store uses.
  const photograph = product?.images.nodes[1] ?? product?.images.nodes[0];
  const price = variant?.price ?? gift.plannedPrice;
  const compareAt =
    variant?.compareAtPrice &&
    Number(variant.compareAtPrice.amount) > Number(variant.price.amount)
      ? variant.compareAtPrice
      : null;
  const freeShipping =
    storeDetails.shippingPolicy &&
    Number(price.amount) >= service.freeShippingFrom;

  const showErrors = (found: LetterErrors) => {
    setErrors(found);
    const first = fields.find(({name}) => found[name]);
    if (first)
      form.current
        ?.querySelector<HTMLElement>(`[name="${first.name}"]`)
        ?.focus();
  };

  useEffect(() => {
    if (result?.status === 'invalid') showErrors(result.errors);
  }, [result]);

  const change = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const field = event.target.name as LetterField;
    onDraft({...draft, [field]: event.target.value});
    if (errors[field]) setErrors({...errors, [field]: undefined});
  };

  const suggestPlace = () => {
    const next = (places.indexOf(draft.place) + 1) % places.length;
    onDraft({...draft, place: places[next]});
    setErrors({...errors, place: undefined});
    setActive('place');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    const found = validateLetter(readLetter(new FormData(event.currentTarget)));
    if (Object.keys(found).length) {
      event.preventDefault();
      showErrors(found);
      return;
    }
    setErrors({});
    onPersonalised();
  };

  const enquire = (label: string) =>
    contactPage ? (
      <Link className="ac-button" to={`/pages/${contactPage.handle}`}>
        {label}
      </Link>
    ) : (
      <a
        className="ac-button"
        href={`mailto:${support.email}?subject=${encodeURIComponent(gift.title)}`}
      >
        {label}
      </a>
    );

  return (
    <fetcher.Form
      ref={form}
      method="post"
      className="ac-form"
      noValidate
      onSubmit={submit}
    >
      <section
        className="ac-personalise"
        id="personalise"
        aria-labelledby="personalise-title"
      >
        <header>
          <h2 id="personalise-title">Make It Personal.</h2>
          <p className="ac-lead">
            Write it here and watch their letter change.
          </p>
        </header>
        <LetterPreview draft={draft} active={active} />
        <div className="ac-fields">
          {fields.map(({name, label, hint, optional, half}) => {
            const Control = name === 'message' ? 'textarea' : 'input';
            const error = errors[name];
            const left = letterLimits[name] - draft[name].length;
            return (
              <div key={name} className="ac-field" data-half={half}>
                <div className="ac-field-label">
                  <label htmlFor={`letter-${name}`}>
                    {label}
                    {optional && <span> Optional</span>}
                  </label>
                  {name === 'place' && (
                    <button
                      type="button"
                      className="ac-link"
                      onClick={suggestPlace}
                    >
                      Suggest one
                    </button>
                  )}
                </div>
                <Control
                  id={`letter-${name}`}
                  name={name}
                  value={draft[name]}
                  maxLength={letterLimits[name]}
                  required={name === 'recipient' || name === 'sender'}
                  autoComplete="off"
                  autoCapitalize={name === 'message' ? 'sentences' : 'words'}
                  enterKeyHint={name === 'message' ? 'enter' : 'next'}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={`letter-${name}-note`}
                  onChange={change}
                  onFocus={() => setActive(name)}
                  onBlur={() => setActive(undefined)}
                  {...(name === 'message' ? {rows: 3} : {type: 'text'})}
                />
                <p className="ac-field-note" id={`letter-${name}-note`}>
                  <span data-error={error ? true : undefined}>
                    {error ?? hint}
                  </span>
                  {(name === 'message' || left <= nearLimit) && (
                    <span aria-hidden="true">
                      {draft[name].length}/{letterLimits[name]}
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        className="ac-purchase"
        id="gift"
        tabIndex={-1}
        aria-labelledby="gift-title"
      >
        <div className="ac-purchase-photo">
          {product && photograph ? (
            <ProductPhoto
              image={photograph}
              title={product.title}
              sizes="(min-width: 900px) 50vw, 100vw"
            />
          ) : (
            <>
              <Art
                name="gift-set"
                alt="Concept image of the complete set: the box, wand, sealed envelope and spell cards."
                sizes="(min-width: 900px) 50vw, 100vw"
              />
              <p className="ac-concept">
                Concept image. The real wand looks different.
              </p>
            </>
          )}
        </div>

        <div className="ac-purchase-panel">
          <h2 id="gift-title">{product?.title ?? gift.title}</h2>
          <p className="ac-price">
            {money(price)}
            {compareAt && <s>{money(compareAt)}</s>}
            {!variant && (
              <small>Planned price. It may change before launch.</small>
            )}
          </p>

          <ul className="ac-included" aria-label="What's included">
            {contents.map((item) => (
              <li key={item.id}>
                {item.name} {item.note && <span>{item.note}</span>}
              </li>
            ))}
          </ul>

          <div className="ac-recap">
            <p>
              {draft.recipient.trim() && draft.sender.trim() ? (
                <>
                  A letter to <strong>{draft.recipient.trim()}</strong>, from{' '}
                  <strong>{draft.sender.trim()}</strong>.
                </>
              ) : (
                'Their letter still needs a name and yours.'
              )}
            </p>
            <a className="ac-link" href="#personalise">
              {draft.recipient.trim() ? 'Edit the letter' : 'Write the letter'}
            </a>
          </div>

          <p className="ac-warning">
            <Flame size={22} aria-hidden="true" />
            <span>
              This wand throws real fire. It needs flash paper to do it, which
              is not included. It is not for young children. An adult must be in
              charge every time, following the instructions supplied with it.
            </span>
          </p>

          {variant?.availableForSale ? (
            <>
              <div className="ac-quantity">
                <label htmlFor="gift-quantity">Quantity</label>
                <div>
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <input
                    id="gift-quantity"
                    name="quantity"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={gift.maxQuantity}
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        Math.min(
                          gift.maxQuantity,
                          Math.max(
                            1,
                            Math.trunc(Number(event.target.value)) || 1,
                          ),
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= gift.maxQuantity}
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                {quantity > 1 && (
                  <p>
                    All {quantity} will carry the same letter. For different
                    names, add them one at a time.
                  </p>
                )}
              </div>

              <div className="ac-buy">
                <button
                  className="ac-button"
                  type="submit"
                  name="intent"
                  value="checkout"
                  disabled={busy}
                  onClick={() => setIntent('checkout')}
                >
                  {busy && intent === 'checkout'
                    ? 'One moment…'
                    : 'Send Someone A Little Magic'}
                </button>
                <button
                  className="ac-button ac-button-quiet"
                  type="submit"
                  name="intent"
                  value="bag"
                  disabled={busy}
                  onClick={() => setIntent('bag')}
                >
                  {busy && intent === 'bag' ? 'Adding…' : 'Add To Cart'}
                </button>
              </div>
              {!commerceEnabled && (
                <p className="ac-fine">
                  You can build your bag now. Direct checkout is not open yet.
                </p>
              )}
            </>
          ) : (
            <div className="ac-buy">
              <p>
                {!reachable
                  ? 'We can’t reach the shop right now. Your letter is safe on this page.'
                  : variant
                    ? 'Sold out for now. Write to us if you’d like one when it returns.'
                    : 'This gift isn’t on sale yet. Write to us if you’d like to know when it is.'}
              </p>
              {reachable ? (
                enquire('Ask About This Gift')
              ) : (
                <a className="ac-button" href={giftPath}>
                  Try Again
                </a>
              )}
            </div>
          )}

          <div className="ac-result" role="status">
            {result?.status === 'failed' && (
              <p data-error="true">{result.message}</p>
            )}
            {result?.status === 'added' && !busy && (
              <>
                <p>
                  In your bag, with a letter to {result.letter.recipient} from{' '}
                  {result.letter.sender}.
                </p>
                {result.notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
                <Link className="ac-link" to="/cart">
                  {commerceEnabled ? 'Review and check out' : 'View your bag'}{' '}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {storeDetails.shippingPolicy && (
            <p className="ac-fine">
              <span>
                {freeShipping
                  ? 'Free delivery within India.'
                  : 'We deliver within India.'}{' '}
                <Link to={`/policies/${storeDetails.shippingPolicy.handle}`}>
                  Shipping policy
                </Link>
              </span>
            </p>
          )}
        </div>
      </section>
    </fetcher.Form>
  );
}

const sheets = {letter: LetterSheet, certificate: CertificateSheet};

/**
 * On a phone the keyboard hides most of the page, so the preview becomes a small
 * window that travels over the sheet to the line being written.
 */
function LetterPreview({
  draft,
  active,
}: {
  draft: LetterDraft;
  active?: LetterField;
}) {
  const pane = useRef<HTMLDivElement>(null);
  const [whole, setWhole] = useState(false);
  const [shown, setShown] = useState<keyof typeof sheets>('letter');
  const Sheet = sheets[shown];

  // The certificate only carries the two names, so anything else is on the letter.
  useEffect(() => {
    if (active && active !== 'recipient' && active !== 'sender')
      setShown('letter');
  }, [active]);

  useEffect(() => {
    const view = pane.current;
    const sheet = view?.querySelector<HTMLElement>('.ac-letter');
    if (!view || !sheet) return;
    const line =
      view.querySelector<HTMLElement>(
        `[data-line="${active ?? 'recipient'}"]`,
      ) ??
      view.querySelector<HTMLElement>(
        `[data-line="${active === 'message' ? 'sender' : 'recipient'}"]`,
      );
    if (!line) return;
    const top =
      line.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
    const spare = Math.max(0, sheet.offsetHeight - view.clientHeight);
    const pan = Math.min(
      spare,
      Math.max(0, top + line.offsetHeight / 2 - view.clientHeight / 2),
    );
    view.style.setProperty('--pan', `${-pan}px`);
  }, [active, draft, whole, shown]);

  return (
    <div className="ac-preview" data-whole={whole || undefined}>
      {isPacked('certificate') && (
        <div className="ac-preview-tabs" role="group" aria-label="Preview">
          {(['letter', 'certificate'] as const).map((name) => (
            <button
              key={name}
              type="button"
              className="ac-link"
              aria-pressed={shown === name}
              onClick={() => setShown(name)}
            >
              Their {name}
            </button>
          ))}
        </div>
      )}
      <div className="ac-preview-pane" ref={pane} data-active={active}>
        <Sheet draft={draft} />
      </div>
      <button
        type="button"
        className="ac-link"
        aria-pressed={whole}
        onClick={() => setWhole(!whole)}
      >
        {whole ? 'Show less' : `See the whole ${shown}`}
      </button>
    </div>
  );
}
