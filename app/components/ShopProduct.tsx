import {useEffect, useState} from 'react';
import {Link} from 'react-router';
import {
  CartForm,
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  useOptimisticVariant,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import type {ProductFragment} from 'storefrontapi.generated';
import {
  categoryFor,
  money,
  productHighlights,
  recommendedAge,
} from '~/lib/catalog';
import {
  CartFeedback,
  ProductCard,
  ProductPhoto,
  useShop,
} from './ShopExperience';

export function ShopProduct({product}: {product: ProductFragment}) {
  const {catalog, storeDetails, commerceEnabled} = useShop();
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  useSelectedOptionInUrlParam(selectedVariant?.selectedOptions ?? []);
  const options = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [recentHandles, setRecentHandles] = useState<string[]>([]);
  const images = product.images.nodes;
  const image = images[imageIndex] ?? selectedVariant?.image;
  const category = categoryFor(product);
  const highlights = productHighlights(product);
  const related = catalog
    .filter(
      (item) =>
        item.handle !== product.handle &&
        categoryFor(item)?.id === category?.id,
    )
    .slice(0, 4);
  const recentlyViewed = recentHandles
    .flatMap((handle) => catalog.find((item) => item.handle === handle) ?? [])
    .slice(0, 4);
  const shortDescription =
    product.description.match(/^.*?[.!?](?:\s|$)/)?.[0] ??
    product.description.slice(0, 220);
  const storyTitle = /f1/i.test(product.title)
    ? 'Bring race day home.'
    : /cyber/i.test(product.title)
      ? 'A little future. In your hands.'
      : category?.id === 'rc'
        ? 'Make the next lap yours.'
        : category?.id === 'build'
          ? 'Start with a little curiosity.'
          : category?.id === 'games'
            ? 'There is always one more round.'
            : category?.id === 'music'
              ? 'Turn an ordinary day up a little.'
              : 'Make some room for play.';
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(
        sessionStorage.getItem('nexgen-recent') ?? '[]',
      );
      const handles = Array.isArray(stored)
        ? stored
            .filter(
              (handle): handle is string =>
                typeof handle === 'string' && handle !== product.handle,
            )
            .slice(0, 8)
        : [];
      setRecentHandles(handles);
      sessionStorage.setItem(
        'nexgen-recent',
        JSON.stringify([product.handle, ...handles]),
      );
    } catch {
      setRecentHandles([]);
    }
  }, [product.handle]);
  useEffect(() => {
    const index = images.findIndex(
      (item) => item.url === selectedVariant?.image?.url,
    );
    setImageIndex(index >= 0 ? index : 0);
  }, [selectedVariant?.id, selectedVariant?.image?.url, images]);
  const purchase = (compact = false) => (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesAdd}
      inputs={{
        lines: selectedVariant
          ? [{merchandiseId: selectedVariant.id, quantity}]
          : [],
      }}
    >
      {(fetcher) => (
        <>
          <button
            className="shop-button shop-add-button"
            type="submit"
            disabled={
              !selectedVariant?.availableForSale || fetcher.state !== 'idle'
            }
          >
            <ShoppingBag size={18} />
            {!selectedVariant?.availableForSale
              ? 'Sold out'
              : fetcher.state !== 'idle'
                ? 'Adding...'
                : fetcher.data?.cart && !fetcher.data?.errors?.length
                  ? 'Added to bag'
                  : 'Add to bag'}
            <ArrowRight size={18} />
          </button>
          <CartFeedback result={fetcher.data} />
          {!compact && (
            <>
              {fetcher.data?.cart && !fetcher.data?.errors?.length && (
                <Link className="shop-text-link" to="/cart">
                  View your bag <ArrowRight size={17} />
                </Link>
              )}
            </>
          )}
        </>
      )}
    </CartForm>
  );
  const specifications = [
    ['Recommended age', recommendedAge(product)?.label],
    ['Specifications', product.specifications?.value],
    ['What is included', product.included?.value],
    ['Safety & care', product.safety?.value],
  ].filter((entry) => entry[1]);
  return (
    <>
      <section className="shop-width shop-pdp">
        <nav className="shop-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link
            to={`/collections/all${category ? `?category=${category.id}` : ''}`}
          >
            {category?.short ?? 'All toys'}
          </Link>
          <span>/</span>
          <span>{product.title}</span>
        </nav>
        <div className="shop-pdp-grid">
          <div className="shop-product-gallery">
            <div className="shop-main-image">
              <ProductPhoto
                image={image}
                title={product.title}
                eager
                sizes="(min-width: 1000px) 55vw, 100vw"
              />
              {images.length > 1 && (
                <div className="shop-gallery-controls">
                  <button
                    className="shop-icon"
                    aria-label="Previous product image"
                    title="Previous image"
                    onClick={() =>
                      setImageIndex(
                        (imageIndex + images.length - 1) % images.length,
                      )
                    }
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span aria-live="polite">
                    {imageIndex + 1} / {images.length}
                  </span>
                  <button
                    className="shop-icon"
                    aria-label="Next product image"
                    title="Next image"
                    onClick={() =>
                      setImageIndex((imageIndex + 1) % images.length)
                    }
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="shop-thumbnails">
                {images.map((thumbnail, index) => (
                  <button
                    key={thumbnail.url}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={imageIndex === index}
                    onClick={() => setImageIndex(index)}
                  >
                    <ProductPhoto
                      image={thumbnail}
                      title={thumbnail.altText ?? `Product view ${index + 1}`}
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="shop-product-info">
            <p className="shop-label">{category?.short ?? 'THE NEXGEN EDIT'}</p>
            <h1>{product.title}</h1>
            {selectedVariant && (
              <div className="shop-price shop-pdp-price">
                {money(selectedVariant.price)}
                {selectedVariant.compareAtPrice &&
                  Number(selectedVariant.compareAtPrice.amount) >
                    Number(selectedVariant.price.amount) && (
                    <s>{money(selectedVariant.compareAtPrice)}</s>
                  )}
              </div>
            )}
            <p className="shop-product-intro">{shortDescription}</p>
            {!!highlights.length && (
              <dl className="shop-highlights">
                {highlights.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div id="purchase" className="shop-purchase">
              {options
                .filter((option) => option.optionValues.length > 1)
                .map((option) => (
                  <fieldset className="shop-variant-options" key={option.name}>
                    <legend>{option.name}</legend>
                    <div>
                      {option.optionValues.map((value) => (
                        <Link
                          key={value.name}
                          to={`/products/${value.handle}?${value.variantUriQuery}`}
                          preventScrollReset
                          replace
                          aria-current={value.selected ? 'true' : undefined}
                          aria-disabled={!value.exists}
                          className={!value.available ? 'is-unavailable' : ''}
                          onClick={(event) => {
                            if (!value.exists) event.preventDefault();
                          }}
                        >
                          {value.name}
                          {!value.available && <small>Sold out</small>}
                        </Link>
                      ))}
                    </div>
                  </fieldset>
                ))}
              <div className="shop-quantity-row">
                <label htmlFor="product-quantity">Quantity</label>
                <div className="shop-quantity">
                  <button
                    type="button"
                    className="shop-icon"
                    aria-label="Decrease quantity"
                    title="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    id="product-quantity"
                    type="number"
                    min="1"
                    max="99"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        Math.max(
                          1,
                          Math.min(99, Number(event.target.value) || 1),
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="shop-icon"
                    aria-label="Increase quantity"
                    title="Increase quantity"
                    disabled={quantity >= 99}
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <span className="shop-availability">
                  {selectedVariant?.availableForSale ? 'Available' : 'Sold out'}
                </span>
              </div>
              {purchase()}
              <p className="shop-purchase-note">
                {commerceEnabled
                  ? 'Payment and delivery options at Shopify checkout.'
                  : 'Browse and build your bag. Direct checkout is not open yet.'}
              </p>
            </div>
            <div className="shop-product-accordions">
              {specifications.map(([title, value]) => (
                <details key={title}>
                  <summary>
                    {title}
                    <Plus size={17} />
                  </summary>
                  <p>{value}</p>
                </details>
              ))}
              <details>
                <summary>
                  Delivery & returns
                  <Plus size={17} />
                </summary>
                {storeDetails.shippingPolicy && storeDetails.refundPolicy ? (
                  <p>
                    <Link
                      to={`/policies/${storeDetails.shippingPolicy.handle}`}
                    >
                      Shipping policy
                    </Link>{' '}
                    and{' '}
                    <Link to={`/policies/${storeDetails.refundPolicy.handle}`}>
                      returns policy
                    </Link>
                    . Delivery charges and available services are shown at
                    checkout.
                  </p>
                ) : (
                  <p>
                    Delivery and returns information will be published before
                    direct orders open.
                  </p>
                )}
              </details>
              {!product.safety && (
                <details>
                  <summary>
                    Before you play
                    <Plus size={17} />
                  </summary>
                  <p>
                    Check the age rating, warnings and instructions on the
                    product packaging. Follow the supplied battery and charging
                    guidance where applicable.
                  </p>
                </details>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="shop-product-story">
        <div className="shop-width shop-story-grid">
          <div>
            <p className="shop-label">GET TO KNOW YOUR NEXT FAVOURITE</p>
            <h2>{storyTitle}</h2>
            {images[1] && (
              <div className="shop-story-image">
                <ProductPhoto
                  image={images[1]}
                  title={product.title}
                  sizes="(min-width: 750px) 40vw, 100vw"
                />
              </div>
            )}
          </div>
          <div
            className="shop-richtext"
            dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
          />
        </div>
      </section>
      {product.media.nodes.some((media) => media.__typename === 'Video') && (
        <section className="shop-width shop-section">
          <div className="shop-section-heading">
            <h2>See it in action.</h2>
          </div>
          {product.media.nodes.map(
            (media) =>
              media.__typename === 'Video' && (
                <video
                  key={media.id}
                  controls
                  muted
                  preload="none"
                  className="shop-product-video"
                  aria-label={`${product.title} demonstration`}
                >
                  {media.sources.map((source) => (
                    <source
                      key={source.url}
                      src={source.url}
                      type={source.mimeType}
                    />
                  ))}
                </video>
              ),
          )}
        </section>
      )}
      {!!related.length && (
        <section className="shop-width shop-section">
          <div className="shop-section-heading">
            <div>
              <p className="shop-label">KEEP THAT CURIOSITY GOING</p>
              <h2>More your kind of fun.</h2>
            </div>
          </div>
          <div className="shop-product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
      {!!recentlyViewed.length && (
        <section className="shop-width shop-section">
          <div className="shop-section-heading">
            <h2>Worth another look.</h2>
          </div>
          <div className="shop-product-grid">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
      <div className="shop-mobile-purchase">
        {selectedVariant && <span>{money(selectedVariant.price)}</span>}
        {purchase(true)}
      </div>
    </>
  );
}
