import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  useLocation,
  useMatches,
} from 'react-router';
import type {Route} from './+types/root';
import favicon from '~/assets/favicon.svg';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import tailwindCss from './styles/tailwind.css?url';
import {isStoreEnabled} from '~/lib/store-mode';
import shopStyles from '~/styles/shop.css?url';
import {loadCatalog, STORE_DETAILS_QUERY} from '~/lib/catalog';
import {ShopLayout} from '~/components/ShopExperience';

export type RootLoader = typeof loader;

/** Routes can export `handle` to replace the store chrome with their own. */
type PageHandle = {
  standalone?: boolean;
  themeColor?: string;
  noindex?: boolean;
};

function usePageHandle(): PageHandle {
  return (useMatches().at(-1)?.handle as PageHandle | undefined) ?? {};
}

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com',
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossOrigin: 'anonymous',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap',
    },
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const [criticalData, catalog, details, cart, isLoggedIn] = await Promise.all([
    loadCriticalData(args),
    loadCatalog(args.context.storefront),
    args.context.storefront.query(STORE_DETAILS_QUERY, {
      cache: args.context.storefront.CacheShort(),
    }),
    deferredData.cart,
    deferredData.isLoggedIn,
  ]);

  const {storefront, env} = args.context;

  return {
    preview: false as const,
    origin: new URL(args.request.url).origin,
    catalog,
    storeDetails: details.shop,
    contactPage: details.contactPage,
    commerceEnabled:
      isStoreEnabled(args.context.env) &&
      Boolean(
        details.shop.shippingPolicy?.body.trim() &&
        details.shop.refundPolicy?.body.trim(),
      ),
    ...deferredData,
    ...criticalData,
    cart,
    isLoggedIn,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN || env.PUBLIC_STORE_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer', // Adjust to your footer menu handle
      },
    })
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  const data = useRouteLoaderData<RootLoader>('root');
  const location = useLocation();
  const page = usePageHandle();

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'NexGen Toys',
    url: data?.origin,
  };
  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NexGen Toys',
    url: data?.origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${data?.origin ?? ''}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content={page.themeColor ?? '#fcfdfb'} />
        <meta name="color-scheme" content="light" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content="NexGen Toys" />
        <meta
          name="robots"
          content={
            data?.commerceEnabled &&
            !page.noindex &&
            !/^\/(search|cart|account|favorites)/.test(location.pathname)
              ? 'index,follow,max-image-preview:large'
              : 'noindex,follow'
          }
        />
        {data?.origin && !location.pathname.startsWith('/products/') && (
          <link rel="canonical" href={`${data.origin}${location.pathname}`} />
        )}
        <meta property="og:site_name" content="NexGen Toys" />
        <meta name="twitter:card" content="summary_large_image" />
        {/* Load global resets first, app overrides next, then Tailwind utilities last
            so utility classes (text-white, bg-*, etc.) always win the cascade. */}
        <link rel="stylesheet" href={resetStyles}></link>
        <link rel="stylesheet" href={appStyles}></link>
        <link rel="stylesheet" href={tailwindCss}></link>
        <link rel="stylesheet" href={shopStyles}></link>
        <Meta />
        <Links />
        <script
          type="application/ld+json"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{__html: JSON.stringify(orgJsonLd)}}
        />
        <script
          type="application/ld+json"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{__html: JSON.stringify(siteJsonLd)}}
        />
      </head>
      <body>
        {/* ADA / WCAG — skip-to-content link visible only when focused */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-nexgen-orange focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');
  const {standalone} = usePageHandle();

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      {standalone ? (
        <Outlet />
      ) : (
        <ShopLayout>
          <Outlet />
        </ShopLayout>
      )}
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const rootData = useRouteLoaderData<RootLoader>('root');
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorStatus = error.status;
  }

  const isNotFound = errorStatus === 404;
  const requiresAccountTunnel =
    import.meta.env.DEV &&
    isRouteErrorResponse(error) &&
    error.status === 400 &&
    typeof error.data === 'string' &&
    error.data.startsWith(
      'Customer Account API OAuth requires a Hydrogen tunnel in local development.',
    );
  const heading = requiresAccountTunnel
    ? 'Sign-in needs a secure preview'
    : isNotFound
      ? 'Page not found'
      : 'Something went wrong';
  const subheading = requiresAccountTunnel
    ? 'Shopify sign-in is unavailable on localhost. Open the HTTPS preview URL from the development terminal to access your account.'
    : isNotFound
      ? "This page isn't in the collection. There is still plenty to explore."
      : 'We could not load this page. Please try again in a moment.';

  const content = (
    <section className="shop-policy shop-empty">
      <p className="shop-label">{errorStatus}</p>
      <h1>{heading}</h1>
      <p>{subheading}</p>
      <a className="shop-button" href="/collections/all">
        Browse all toys
      </a>
      <a className="shop-text-link" href="/">
        Go to homepage
      </a>
    </section>
  );

  // When root loader data is available, wrap the error page in the full
  // site chrome (header + footer + asides) so 404s and runtime errors
  // still feel like the rest of the site.
  if (rootData && !rootData.preview) {
    return (
      <Analytics.Provider
        cart={rootData.cart}
        shop={rootData.shop}
        consent={rootData.consent}
      >
        <ShopLayout>{content}</ShopLayout>
      </Analytics.Provider>
    );
  }

  return (
    <div className="play-store">
      <main id="main-content" tabIndex={-1}>
        {content}
      </main>
    </div>
  );
}
