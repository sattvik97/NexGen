import type {ReactNode} from 'react';
import {Link} from 'react-router';
import {Plus} from 'lucide-react';
import {useShop} from '~/components/ShopExperience';
import {
  contents,
  flashPaper,
  isPacked,
  reviews,
  service,
  support,
} from '~/data/academy';
import type {GiftProduct} from '~/lib/gift';
import {letterLimits} from '~/lib/personalisation';

/** Shows customers' words once there are real ones, and plain facts until then. */
export function Assurances() {
  const {storeDetails} = useShop();
  return (
    <section
      className="ac-assurances"
      id="reviews"
      aria-labelledby="reviews-title"
    >
      <h2 id="reviews-title">Little Moments. Extraordinary Memories.</h2>
      {reviews.length ? (
        <ul className="ac-reviews">
          {reviews.map((review) => (
            <li key={`${review.name}-${review.quote.slice(0, 24)}`}>
              <blockquote>{review.quote}</blockquote>
              <p>
                {review.name}
                {review.detail && <span>{review.detail}</span>}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="ac-lead">
            This gift is new, so there are no reviews to show you yet. Here is
            what we can tell you today.
          </p>
          <dl>
            <div>
              <dt>The letter is yours</dt>
              <dd>
                It uses the names and message you type, and you see the wording
                before you order.
              </dd>
            </div>
            <div>
              <dt>It arrives ready to give</dt>
              <dd>
                The wand, letter and cards come together in one presentation
                box.
              </dd>
            </div>
            {storeDetails.refundPolicy && (
              <div>
                <dt>If it arrives damaged</dt>
                <dd>
                  Tell us within 3 days of delivery. For accepted claims we
                  arrange collection and cover the return.
                </dd>
              </div>
            )}
          </dl>
        </>
      )}
    </section>
  );
}

export function Questions({product}: {product: GiftProduct | null}) {
  const {storeDetails, contactPage} = useShop();
  const {shippingPolicy, refundPolicy} = storeDetails;

  const questions: [string, ReactNode][] = [
    [
      'What comes inside the box?',
      <p key="answer">
        {product?.included?.value ??
          `${contents.map((item) => item.name).join(', ')}. The wand comes with its USB charging cable. Flash paper is not included.`}
      </p>,
    ],
    [
      'Can I personalise the letter?',
      <p key="answer">
        Yes. You choose their name, the address written on it and who put their
        name forward. You can add a message of up to {letterLimits.message}{' '}
        characters too. The <a href="#personalise">preview</a> shows the wording
        exactly as you have entered it. That address is only for the letter: the
        delivery address comes later, at checkout.
        {isPacked('certificate') && ' Both names go on the certificate too.'}
      </p>,
    ],
    [
      'How does the wand work?',
      <div key="answer">
        <p>
          It throws real fire. You push a small twist of flash paper into the
          tip, point the wand at open space and press the button on the grip.
          The paper catches and flies out as a ball of fire that is gone in a
          blink.
        </p>
        <p>
          Flash paper often arrives slightly damp and has to dry before it will
          light. The wand itself charges by USB.
        </p>
        {product?.specifications?.value && (
          <p>{product.specifications.value}</p>
        )}
      </div>,
    ],
    ...(flashPaper
      ? ([
          ['Does it come with flash paper?', <p key="answer">{flashPaper}</p>],
        ] satisfies [string, ReactNode][])
      : []),
    [
      'What is the recommended age?',
      <p key="answer">
        {product?.age?.value
          ? `Recommended age: ${product.age.value}. `
          : 'Check the age rating on the packaging. '}
        The wand throws real fire, so it is not for young children, and a
        responsible adult must be in charge every time it is used.
      </p>,
    ],
    [
      'How long does delivery take?',
      <p key="answer">
        {shippingPolicy ? (
          <>
            {service.delivery} We deliver within India.{' '}
            <Link to={`/policies/${shippingPolicy.handle}`}>
              Read the shipping policy
            </Link>
          </>
        ) : (
          'Delivery information will be published before orders open.'
        )}
      </p>,
    ],
    [
      'Can I send it directly to someone as a gift?',
      <p key="answer">
        Yes, anywhere we deliver in India. Enter their address as the delivery
        address at checkout. If you need the price kept out of the parcel, ask
        us before you order so we can confirm it.
      </p>,
    ],
    [
      'What if the product arrives damaged?',
      <p key="answer">
        {refundPolicy ? (
          <>
            {service.damage}{' '}
            <Link to={`/policies/${refundPolicy.handle}`}>
              Read the returns policy
            </Link>
          </>
        ) : (
          <>
            Email us at <a href={`mailto:${support.email}`}>{support.email}</a>{' '}
            with your order number.
          </>
        )}
      </p>,
    ],
    [
      'What safety precautions are necessary?',
      <div key="answer">
        {product?.safety?.value && <p>{product.safety.value}</p>}
        <p>
          It is a real flame, so treat it like one. A responsible adult must be
          in charge. Hold it at arm&apos;s length and fire it only into open
          space, never towards a person or an animal, and never look into the
          tip. Keep it away from faces, hair, loose clothing, curtains and
          anything else that can burn.
        </p>
        <p>
          Load one small piece of paper at a time, and keep the rest closed away
          from the wand and from any heat. The instructions supplied with the
          wand always come first.
        </p>
      </div>,
    ],
  ];

  return (
    <section
      className="ac-questions"
      id="questions"
      aria-labelledby="questions-title"
    >
      <div>
        <h2 id="questions-title">Before you send it.</h2>
        <p>
          Something else?{' '}
          {contactPage ? (
            <Link to={`/pages/${contactPage.handle}`}>Write to us</Link>
          ) : (
            <a href={`mailto:${support.email}`}>Write to us</a>
          )}
        </p>
      </div>
      <div>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>
              <h3>{question}</h3>
              <Plus size={20} aria-hidden="true" />
            </summary>
            {answer}
          </details>
        ))}
      </div>
    </section>
  );
}
