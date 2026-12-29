import {useEffect, useRef, useState, type ReactNode} from 'react';
import {
  Form,
  Link,
  useLocation,
  useRouteLoaderData,
  useSearchParams,
} from 'react-router';
import {CartForm} from '@shopify/hydrogen';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react';
import type {RootLoader} from '~/root';
import {
  categories,
  categoryFor,
  imageUrl,
  matchesProduct,
  money,
  recommendedAge,
  type DiscoveryProduct,
  type ShopImage,
} from '~/lib/catalog';
import {FavoritesProvider, useFavorites} from '~/lib/favorites';
import {gift, giftPath} from '~/data/academy';

export function useShop() {
  const data = useRouteLoaderData<RootLoader>('root');
  if (!data) throw new Error('Store data is unavailable');
  return data;
}

export function ProductPhoto({
  image,
  title,
  eager = false,
  sizes = '(min-width: 1000px) 25vw, 50vw',
}: {
  image?: ShopImage | null;
  title: string;
  eager?: boolean;
  sizes?: string;
}) {
  if (!image)
    return (
      <div className="shop-no-image">
        <ShoppingBag aria-hidden="true" />
        <span>{title}</span>
      </div>
    );
  return (
    <img
      src={imageUrl(image, 800)}
      srcSet={[240, 400, 640, 800, 1200, 1600]
        .map((width) => `${imageUrl(image, width)} ${width}w`)
        .join(', ')}
      sizes={sizes}
      width={image.width ?? 800}
      height={image.height ?? 800}
      alt={image.altText || title}
      loading={eager ? 'eager' : 'lazy'}
      {...(eager ? {fetchpriority: 'high'} : {})}
    />
  );
}

export function ShopLayout({children}: {children: ReactNode}) {
  return (
    <FavoritesProvider>
      <ShopChrome>{children}</ShopChrome>
    </FavoritesProvider>
  );
}

function ShopChrome({children}: {children: ReactNode}) {
  const {catalog, cart, storeDetails, contactPage, isLoggedIn} = useShop();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const navigation = useRef<HTMLDetailsElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const suggestions = catalog
    .filter((product) => matchesProduct(product, query))
    .slice(0, 5);
  const activeCategories = categories.filter((category) =>
    catalog.some((product) => categoryFor(product)?.id === category.id),
  );
  useEffect(() => {
    setSearchOpen(false);
    if (navigation.current) navigation.current.open = false;
  }, [location.pathname, location.search]);
  useEffect(() => {
    const closePanels = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (searchBox.current?.contains(document.activeElement)) {
        event.preventDefault();
        searchBox.current.querySelector('input')?.focus();
        setSearchOpen(false);
      }
      if (navigation.current?.contains(document.activeElement)) {
        navigation.current.open = false;
        navigation.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('keydown', closePanels);
    return () => document.removeEventListener('keydown', closePanels);
  }, []);
  const policies = [
    storeDetails.shippingPolicy,
    storeDetails.refundPolicy,
    storeDetails.privacyPolicy,
    storeDetails.termsOfService,
  ].filter((policy) => policy != null);
  return (
    <div className="play-store">
      <div className="shop-topline">
        <span>SMALL THINGS. VERY BIG FUN.</span>
        <span>India / INR</span>
      </div>
      <header className="shop-header">
        <Link to="/" className="shop-wordmark" aria-label="NexGen Toys home">
          NEXGEN
          <span>
            TOYS<span className="shop-logo-dot">.</span>
          </span>
        </Link>
        <div
          className="shop-header-search"
          ref={searchBox}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setSearchOpen(false);
          }}
        >
          <Form
            action="/search"
            className="shop-search"
            role="search"
            onSubmit={() => setSearchOpen(false)}
          >
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              name="q"
              aria-label="Search toys"
              placeholder="RC cars, science kits, one more game..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              autoComplete="off"
            />
            <button
              className="shop-icon"
              aria-label="Submit search"
              title="Search"
            >
              <ArrowRight size={19} />
            </button>
          </Form>
          {searchOpen && (
            <div className="shop-suggestions">
              <p className="shop-label">
                {query ? 'PRODUCTS' : 'EXPLORE THE STORE'}
              </p>
              {query ? (
                <>
                  {suggestions.map((product) => (
                    <Link key={product.id} to={`/products/${product.handle}`}>
                      <ProductPhoto
                        image={product.featuredImage}
                        title={product.title}
                      />
                      <span>
                        {product.title}
                        <small>
                          {money(product.priceRange.minVariantPrice)}
                        </small>
                      </span>
                      <ArrowUpRight size={16} />
                    </Link>
                  ))}
                  {!suggestions.length && (
                    <>
                      <p>No matching products. A few other places to start:</p>
                      {activeCategories.slice(0, 3).map((category) => (
                        <Link
                          key={category.id}
                          to={`/collections/all?category=${category.id}`}
                        >
                          {category.short}
                          <ArrowUpRight size={16} />
                        </Link>
                      ))}
                    </>
                  )}
                  <Link to={`/search?q=${encodeURIComponent(query)}`}>
                    See all results <ArrowRight size={16} />
                  </Link>
                </>
              ) : (
                activeCategories.slice(0, 4).map((category) => (
                  <Link
                    key={category.id}
                    to={`/collections/all?category=${category.id}`}
                  >
                    {category.short}
                    <ArrowUpRight size={16} />
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
        <div className="shop-actions">
          <Link
            to="/account"
            className="shop-icon"
            aria-label="Your account"
            title={isLoggedIn ? 'Your account' : 'Sign in'}
          >
            <UserRound size={21} />
          </Link>
          <Link
            to="/collections/all?saved=1"
            className="shop-icon"
            aria-label="Saved products"
            title="Saved products"
          >
            <Heart size={21} />
          </Link>
          <Link to="/cart" className="shop-cart-link" aria-label="Shopping bag">
            <ShoppingBag size={21} />
            <span className="shop-bag-label">Bag</span>
            <span className="shop-count">{cart?.totalQuantity ?? 0}</span>
          </Link>
        </div>
        <details className="shop-mobile-nav" ref={navigation}>
          <summary aria-label="Toggle navigation">
            <Menu size={22} />
          </summary>
          <nav aria-label="Mobile navigation">
            <Link to="/collections/all">All toys</Link>
            {activeCategories.map((category) => (
              <Link
                key={category.id}
                to={`/collections/all?category=${category.id}`}
              >
                {category.short}
                <ArrowUpRight size={17} />
              </Link>
            ))}
            <Link to="/collections/all?gift=1">Find a gift</Link>
            <Link to="/account">
              Your account <UserRound size={17} />
            </Link>
          </nav>
        </details>
      </header>
      <nav className="shop-desktop-nav" aria-label="Main navigation">
        <Link to="/collections/all">All toys</Link>
        {activeCategories.map((category) => (
          <Link
            key={category.id}
            to={`/collections/all?category=${category.id}`}
          >
            {category.short}
          </Link>
        ))}
        <Link className="shop-gift-link" to="/collections/all?gift=1">
          Find a gift <ArrowUpRight size={15} />
        </Link>
      </nav>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="shop-footer">
        <div className="shop-footer-top shop-width">
          <div>
            <Link to="/" className="shop-wordmark">
              NEXGEN<span>TOYS.</span>
            </Link>
            <h2>
              Keep your
              <br />
              playful side.
            </h2>
            <p>
              RC laps. Kitchen-table experiments.
              <br />
              And games that go one round longer.
            </p>
          </div>
          <div>
            <h3>Find your fun</h3>
            <Link to="/collections/all">All toys</Link>
            {activeCategories.map((category) => (
              <Link
                key={category.id}
                to={`/collections/all?category=${category.id}`}
              >
                {category.short}
              </Link>
            ))}
          </div>
          <div>
            <h3>A little help</h3>
            <Link to="/account">Your account</Link>
            <Link to="/collections/all?gift=1">Find a gift</Link>
            <Link to="/cart">Your bag</Link>
            {contactPage && (
              <Link to={`/pages/${contactPage.handle}`}>
                {contactPage.title}
              </Link>
            )}
            {policies.map((policy) => (
              <Link key={policy.handle} to={`/policies/${policy.handle}`}>
                {policy.title}
              </Link>
            ))}
            {!storeDetails.shippingPolicy || !storeDetails.refundPolicy ? (
              <p>
                Direct checkout is not open yet.
                <br />
                Delivery and returns information is being prepared.
              </p>
            ) : null}
          </div>
        </div>
        <div className="shop-footer-bottom shop-width">
          <span>&copy; {new Date().getFullYear()} NexGen Toys</span>
          <span>India / INR</span>
          <span>A little less scrolling. A little more playing.</span>
        </div>
      </footer>
    </div>
  );
}

export function QuickAdd({product}: {product: DiscoveryProduct}) {
  const variant = product.selectedOrFirstAvailableVariant;
  if (!product.availableForSale || !variant?.availableForSale)
    return <span className="shop-stock-label">Sold out</span>;
  if (product.handle === gift.handle)
    return (
      <Link className="shop-card-add" to={giftPath}>
        Personalise this gift <ArrowUpRight size={17} />
      </Link>
    );
  if (product.variants.nodes.length > 1)
    return (
      <Link
        className="shop-card-add"
        to={`/products/${product.handle}`}
        aria-label={`Choose options for ${product.title}`}
      >
        Choose options <ArrowUpRight size={17} />
      </Link>
    );
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesAdd}
      inputs={{lines: [{merchandiseId: variant.id, quantity: 1}]}}
    >
      {(fetcher) => (
        <>
          <button
            className="shop-card-add"
            type="submit"
            disabled={fetcher.state !== 'idle'}
            aria-label={`Add ${product.title} to bag`}
          >
            {fetcher.state !== 'idle'
              ? 'Adding...'
              : fetcher.data?.cart && !fetcher.data?.errors?.length
                ? 'Added to bag'
                : 'Quick add'}
            {fetcher.data?.cart && !fetcher.data?.errors?.length ? (
              <Check size={17} />
            ) : (
              <Plus size={17} />
            )}
          </button>
          <CartFeedback result={fetcher.data} />
        </>
      )}
    </CartForm>
  );
}

export function CartFeedback({
  result,
}: {
  result?: {
    errors?: {message: string}[];
    warnings?: {message: string}[];
    cart?: unknown;
  };
}) {
  const messages = [
    ...new Set(
      [...(result?.errors ?? []), ...(result?.warnings ?? [])].map(
        (item) => item.message,
      ),
    ),
  ];
  return (
    <div role="status" className="shop-form-feedback">
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}

export function ProductCard({
  product,
  eager = false,
}: {
  product: DiscoveryProduct;
  eager?: boolean;
}) {
  const {isFavorite, toggle} = useFavorites();
  const saved = isFavorite(product.handle);
  const variant = product.selectedOrFirstAvailableVariant;
  const discounted =
    variant?.compareAtPrice &&
    variant.price.currencyCode ===
      product.priceRange.minVariantPrice.currencyCode &&
    Number(variant.price.amount) ===
      Number(product.priceRange.minVariantPrice.amount) &&
    variant.compareAtPrice.currencyCode === variant.price.currencyCode &&
    Number(variant.compareAtPrice.amount) > Number(variant.price.amount);
  return (
    <article className="shop-product-card">
      <div className="shop-card-media">
        <Link
          to={`/products/${product.handle}`}
          tabIndex={-1}
          aria-hidden="true"
        >
          <ProductPhoto
            image={product.featuredImage}
            title={product.title}
            eager={eager}
          />
        </Link>
        {discounted && <span className="shop-sale">Sale</span>}
        <button
          className={`shop-icon shop-save ${saved ? 'is-saved' : ''}`}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${product.title}`}
          title={saved ? 'Remove from saved' : 'Save product'}
          aria-pressed={saved}
          onClick={() =>
            toggle({
              handle: product.handle,
              title: product.title,
              image: product.featuredImage?.url ?? '',
              priceINR: Number(product.priceRange.minVariantPrice.amount),
            })
          }
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="shop-card-info">
        <p className="shop-label">
          {categoryFor(product)?.short || 'The toy edit'}
        </p>
        <h3>
          <Link to={`/products/${product.handle}`}>{product.title}</Link>
        </h3>
        <div className="shop-price">
          {product.priceRange.minVariantPrice.amount !==
            product.priceRange.maxVariantPrice.amount && <small>From </small>}
          {money(product.priceRange.minVariantPrice)}
          {discounted && <s>{money(variant.compareAtPrice!)}</s>}
        </div>
        {recommendedAge(product) && (
          <small>Recommended age: {recommendedAge(product)?.label}</small>
        )}
        <QuickAdd product={product} />
      </div>
    </article>
  );
}

export function ShopHome() {
  const {catalog} = useShop();
  const racer =
    catalog.find(
      (product) => /f1/i.test(product.title) && product.availableForSale,
    ) ??
    catalog.find(
      (product) => product.featuredImage && product.availableForSale,
    );
  const worlds = categories
    .map((category) => ({
      ...category,
      product: catalog.find(
        (product) =>
          categoryFor(product)?.id === category.id && product.availableForSale,
      ),
    }))
    .filter((category) => category.product);
  const picks = worlds.map((category) => category.product!).slice(0, 4);
  const rcProducts = catalog
    .filter((product) => categoryFor(product)?.id === 'rc')
    .slice(0, 4);
  return (
    <>
      <section className="shop-hero">
        {racer && (
          <div className="shop-hero-photo">
            <ProductPhoto
              image={racer.featuredImage}
              title={racer.title}
              eager
              sizes="100vw"
            />
          </div>
        )}
        <div className="shop-hero-content shop-width">
          <p className="shop-label">
            <span className="shop-live-dot" /> FOR THE KID IN EVERYONE
          </p>
          <h1>
            NEXGEN TOYS
            <span>
              Serious about
              <br />
              having fun.
            </span>
          </h1>
          <p>
            Remote-control racers. Curious little builds.
            <br />
            Games worth putting your phone down for.
          </p>
          <div className="shop-hero-buttons">
            <Link className="shop-button" to="/collections/all?category=rc">
              Explore the RC garage <ArrowUpRight size={19} />
            </Link>
            <Link className="shop-text-link" to="/collections/all?gift=1">
              Find a gift <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        {racer && (
          <Link className="shop-hero-product" to={`/products/${racer.handle}`}>
            <span>
              <small>IN THE SPOTLIGHT</small>
              {racer.title}
            </span>
            <span>
              {money(racer.priceRange.minVariantPrice)}{' '}
              <ArrowUpRight size={21} />
            </span>
          </Link>
        )}
        <div className="shop-hero-index">01 / PLAY STARTS HERE</div>
      </section>
      <section className="shop-worlds shop-width">
        <div className="shop-section-heading">
          <div>
            <p className="shop-label">FOLLOW YOUR CURIOSITY</p>
            <h2>What&apos;s your kind of fun?</h2>
          </div>
          <Link className="shop-text-link" to="/collections/all">
            All toys <ArrowRight size={18} />
          </Link>
        </div>
        <div className="shop-world-grid">
          {worlds.map((category, index) => (
            <Link
              className={`shop-world shop-world-${index % 4}`}
              key={category.id}
              to={`/collections/all?category=${category.id}`}
            >
              <span className="shop-label">
                0{index + 1} / {category.short}
              </span>
              <div>
                <ProductPhoto
                  image={category.product!.featuredImage}
                  title={category.product!.title}
                />
              </div>
              <h3>
                {category.title}
                <ArrowUpRight size={22} />
              </h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="shop-gift-band">
        <div className="shop-width shop-gift-inner">
          <div>
            <p className="shop-label">GOOD GIFTS. NO GUESSWORK ON PRICE.</p>
            <h2>
              Big grin.
              <br />
              Your budget.
            </h2>
          </div>
          <div>
            <p>A small surprise or the main event?</p>
            <div className="shop-budgets">
              {[500, 1000, 2000, 5000]
                .filter((budget) =>
                  catalog.some(
                    (product) =>
                      Number(product.priceRange.minVariantPrice.amount) <
                      budget,
                  ),
                )
                .map((budget) => (
                  <Link
                    key={budget}
                    to={`/collections/all?gift=1&budget=${budget}`}
                  >
                    Under {money({amount: String(budget), currencyCode: 'INR'})}
                    <ArrowUpRight size={17} />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>
      <section className="shop-width shop-section">
        <div className="shop-section-heading">
          <div>
            <p className="shop-label">DIFFERENT KINDS OF BRILLIANT</p>
            <h2>The one-more-look edit.</h2>
          </div>
          <Link className="shop-text-link" to="/collections/all">
            Keep exploring <ArrowRight size={18} />
          </Link>
        </div>
        <div className="shop-product-grid">
          {picks.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      {!!rcProducts.length && (
        <section className="shop-rc-band">
          <div className="shop-width shop-section">
            <div className="shop-section-heading">
              <div>
                <p className="shop-label">OFF THE SCREEN. ON THE FLOOR.</p>
                <h2>Your next lap starts here.</h2>
                <p>Drift cars, crawlers, and a little race-day energy.</p>
              </div>
              <Link
                className="shop-text-link"
                to="/collections/all?category=rc"
              >
                Visit the RC garage <ArrowRight size={18} />
              </Link>
            </div>
            <div className="shop-product-grid">
              {rcProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function ShopDiscovery({
  products,
  heading,
  description,
  resolvedQuery = false,
}: {
  products?: DiscoveryProduct[];
  heading?: string;
  description?: string;
  resolvedQuery?: boolean;
}) {
  const {catalog} = useShop();
  const {isFavorite} = useFavorites();
  const [params, setParams] = useSearchParams();
  const source = products ?? catalog;
  const category = categories.find(
    (item) => item.id === params.get('category'),
  );
  const query = params.get('q') ?? '';
  const budget = Number(params.get('budget')) || Infinity;
  const saved = params.get('saved') === '1';
  const gift = params.get('gift') === '1';
  const sort = params.get('sort') ?? 'name';
  const available = params.get('available') === '1';
  const age = params.get('age') ?? '';
  const ages = [
    ...new Set(
      source.flatMap((product) => recommendedAge(product)?.label ?? []),
    ),
  ];
  const filtered = source.filter(
    (product) =>
      (!category || categoryFor(product)?.id === category.id) &&
      (resolvedQuery || matchesProduct(product, query)) &&
      Number(product.priceRange.minVariantPrice.amount) < budget &&
      (!available || product.availableForSale) &&
      (!saved || isFavorite(product.handle)) &&
      (!age || recommendedAge(product)?.label === age),
  );
  if (sort === 'price-asc' || sort === 'price-desc')
    filtered.sort(
      (first, second) =>
        (Number(first.priceRange.minVariantPrice.amount) -
          Number(second.priceRange.minVariantPrice.amount)) *
        (sort === 'price-asc' ? 1 : -1),
    );
  if (sort === 'new')
    filtered.sort((first, second) =>
      second.createdAt.localeCompare(first.createdAt),
    );
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, {preventScrollReset: true});
  };
  const title =
    heading ??
    (saved
      ? 'Your saved finds.'
      : query
        ? `Results for "${query}"`
        : category
          ? category.title
          : gift
            ? 'Find their next favourite.'
            : 'A whole lot of fun.');
  const categoryPhoto =
    category &&
    source.find((product) => categoryFor(product)?.id === category.id)
      ?.featuredImage;
  return (
    <>
      <section
        className={`shop-discovery-heading ${categoryPhoto ? 'has-image' : ''}`}
      >
        <div className="shop-width">
          <nav className="shop-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>{query ? 'Search' : 'Shop'}</span>
          </nav>
          <p className="shop-label">
            {gift ? 'THE GIFT FINDER' : 'THE NEXGEN COLLECTION'}
          </p>
          <h1>{title}</h1>
          <p>
            {description ??
              category?.line ??
              (gift
                ? 'For birthdays, big milestones and just because.'
                : 'For little discoveries and lifelong obsessions.')}
          </p>
        </div>
        {categoryPhoto && (
          <div className="shop-discovery-photo">
            <ProductPhoto
              image={categoryPhoto}
              title={category!.title}
              eager
              sizes="300px"
            />
          </div>
        )}
      </section>
      <section className="shop-width shop-section">
        <div
          className="shop-filter-categories"
          role="group"
          aria-label="Shop by interest"
        >
          <button
            aria-pressed={!category}
            onClick={() => update('category', '')}
          >
            All toys
          </button>
          {categories
            .filter((item) =>
              source.some((product) => categoryFor(product)?.id === item.id),
            )
            .map((item) => (
              <button
                key={item.id}
                aria-pressed={category?.id === item.id}
                onClick={() => update('category', item.id)}
              >
                {item.short}
              </button>
            ))}
        </div>
        <div className="shop-filters">
          <label>
            Budget
            <select
              value={Number.isFinite(budget) ? String(budget) : ''}
              onChange={(event) => update('budget', event.target.value)}
            >
              <option value="">Any price</option>
              {[500, 1000, 2000, 5000].map((amount) => (
                <option key={amount} value={amount}>
                  Under {money({amount: String(amount), currencyCode: 'INR'})}
                </option>
              ))}
            </select>
          </label>
          {!!ages.length && (
            <label>
              Recommended age
              <select
                value={age}
                onChange={(event) => update('age', event.target.value)}
              >
                <option value="">All ages listed</option>
                {ages.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          )}
          <label className="shop-check">
            <input
              type="checkbox"
              checked={available}
              onChange={(event) =>
                update('available', event.target.checked ? '1' : '')
              }
            />
            In stock
          </label>
          <label className="shop-sort">
            Sort by
            <select
              value={sort}
              onChange={(event) => update('sort', event.target.value)}
            >
              <option value="name">Name: A-Z</option>
              <option value="new">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>
        <div className="shop-results-count">
          <p role="status">
            {filtered.length} {filtered.length === 1 ? 'find' : 'finds'}
            {saved ? ' saved' : ''}
          </p>
          {(category ||
            Number.isFinite(budget) ||
            available ||
            query ||
            age ||
            saved) && (
            <button
              onClick={() =>
                setParams(gift ? {gift: '1'} : {}, {preventScrollReset: true})
              }
            >
              Clear filters <X size={14} />
            </button>
          )}
        </div>
        {filtered.length ? (
          <div className="shop-product-grid">
            {filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index < 4}
              />
            ))}
          </div>
        ) : (
          <div className="shop-empty">
            <Search size={32} />
            <h2>{saved ? 'No saved finds yet.' : 'No finds this time.'}</h2>
            <p>
              {saved
                ? 'Something good is waiting in the collection.'
                : 'Nothing in the current collection matches these choices.'}
            </p>
            <Link className="shop-button" to="/collections/all">
              Explore all toys <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </section>
      {!filtered.length && !!catalog.length && (
        <section className="shop-width shop-section">
          <div className="shop-section-heading">
            <h2>A few other directions.</h2>
          </div>
          <div className="shop-product-grid">
            {catalog
              .filter((product) => product.availableForSale)
              .slice(0, 4)
              .map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </section>
      )}
    </>
  );
}
