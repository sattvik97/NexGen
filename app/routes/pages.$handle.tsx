import {useLoaderData} from 'react-router';
import {useForm, ValidationError} from '@formspree/react';
import {Send} from 'lucide-react';
import type {Route} from './+types/pages.$handle';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `${data?.page.title ?? 'Page'} | NexGen Toys`}];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }

  const [{page}] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {
      variables: {
        handle: params.handle,
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!page) {
    throw new Response('Not Found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.handle, data: page});

  return {
    page,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Page() {
  const {page} = useLoaderData<typeof loader>();
  return (
    <article className="shop-policy">
      <h1>{page.title}</h1>
      {page.body.trim() ? (
        <div
          className="shop-richtext"
          dangerouslySetInnerHTML={{__html: page.body}}
        />
      ) : page.handle !== 'contact' ? (
        <p>Details for this page are not available yet.</p>
      ) : null}
      {page.handle === 'contact' && <ContactForm />}
    </article>
  );
}

function ContactForm() {
  const [state, handleSubmit] = useForm('mdekzykj');

  return (
    <div className="shop-contact">
      <p>
        <a href="mailto:toys.nexgen@gmail.com">toys.nexgen@gmail.com</a>
      </p>
      {state.succeeded ? (
        <div role="status" className="shop-contact-status">
          <h2>Thank you for getting in touch</h2>
          <p>Your message has been submitted.</p>
        </div>
      ) : (
        <form
          method="post"
          action="https://formspree.io/f/mdekzykj"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          aria-busy={state.submitting}
        >
          <fieldset disabled={state.submitting}>
            <legend className="sr-only">Contact Nexgen Toys</legend>
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
            />
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              aria-describedby="contact-email-error"
            />
            <ValidationError
              id="contact-email-error"
              prefix="Email"
              field="email"
              errors={state.errors}
            />
            <label htmlFor="contact-order">Order number (optional)</label>
            <input id="contact-order" name="orderNumber" maxLength={80} />
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              required
              minLength={10}
              maxLength={5000}
              rows={6}
              aria-describedby="contact-message-error"
            />
            <ValidationError
              id="contact-message-error"
              prefix="Message"
              field="message"
              errors={state.errors}
            />
            <div hidden aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <input
              type="hidden"
              name="_subject"
              value="Nexgen Toys customer enquiry"
            />
            <p className="shop-contact-privacy">
              Your details and message are processed by Formspree so Nexgen Toys
              can respond to your enquiry. Please do not include passwords or
              payment card details.{' '}
              <a href="/policies/privacy-policy">Privacy policy</a>
              {' · '}
              <a href="https://formspree.io/legal/privacy-policy/">
                Formspree privacy policy
              </a>
            </p>
            {state.errors && (
              <div role="alert" className="shop-contact-error">
                <p>
                  Your message was not submitted. Please try again or email us
                  directly.
                </p>
                <ValidationError errors={state.errors} />
              </div>
            )}
            <button
              type="submit"
              className="shop-button"
              disabled={state.submitting}
            >
              <Send size={18} aria-hidden="true" />
              {state.submitting ? 'Sending...' : 'Send message'}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}

const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
` as const;
