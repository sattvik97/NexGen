import {Form, Link, useActionData, useNavigation} from 'react-router';
import type {action} from '~/routes/cart';
import {CartForm} from '@shopify/hydrogen';
import {
  ArrowRight,
  LockKeyhole,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {money} from '~/lib/catalog';
import {CartFeedback, ProductPhoto, useShop} from './ShopExperience';

/** Choices saved with a line, such as a gift letter. "_" marks private keys. */
function LineDetails({
  attributes,
}: {
  attributes: {key: string; value?: string | null}[];
}) {
  const visible = attributes.filter(
    ({key, value}) => value && !key.startsWith('_'),
  );
  if (!visible.length) return null;
  return (
    <dl className="shop-cart-details">
      {visible.map(({key, value}) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ShopCart({cart}: {cart: CartApiQueryFragment | null}) {
  const {commerceEnabled, storeDetails, isLoggedIn} = useShop();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const checkingOut =
    navigation.state !== 'idle' &&
    navigation.formData?.get('intent') === 'checkout';
  const lines = cart?.lines.nodes ?? [];
  const subtotal = cart?.cost.subtotalAmount;
  const total = cart?.cost.totalAmount;
  const savings =
    subtotal && total && subtotal.currencyCode === total.currencyCode
      ? Math.max(0, Number(subtotal.amount) - Number(total.amount))
      : 0;
  return (
    <section className="shop-width shop-section shop-cart-page">
      <nav className="shop-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Your bag</span>
      </nav>
      <div className="shop-section-heading">
        <div>
          <p className="shop-label">GOOD FINDS, ALL TOGETHER</p>
          <h1>
            Your bag
            {cart?.totalQuantity ? <span> ({cart.totalQuantity})</span> : null}.
          </h1>
        </div>
        <Link className="shop-text-link" to="/collections/all">
          Keep exploring <ArrowRight size={18} />
        </Link>
      </div>
      {!lines.length ? (
        <div className="shop-empty">
          <ShoppingBag size={36} />
          <h2>Room for something fun.</h2>
          <p>Your next favourite is waiting in the collection.</p>
          <Link className="shop-button" to="/collections/all">
            Find your kind of play <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="shop-cart-grid">
          <div className="shop-cart-lines">
            {lines.map((line) => (
              <article className="shop-cart-line" key={line.id}>
                <Link
                  className="shop-cart-image"
                  to={`/products/${line.merchandise.product.handle}`}
                >
                  <ProductPhoto
                    image={line.merchandise.image}
                    title={line.merchandise.product.title}
                    sizes="140px"
                  />
                </Link>
                <div className="shop-cart-line-info">
                  <h2>
                    <Link to={`/products/${line.merchandise.product.handle}`}>
                      {line.merchandise.product.title}
                    </Link>
                  </h2>
                  {line.merchandise.title !== 'Default Title' && (
                    <p>{line.merchandise.title}</p>
                  )}
                  <p>{money(line.cost.amountPerQuantity)} each</p>
                  <LineDetails attributes={line.attributes} />
                  <div className="shop-cart-line-actions">
                    <div className="shop-quantity">
                      <CartForm
                        route="/cart"
                        action={CartForm.ACTIONS.LinesUpdate}
                        inputs={{
                          lines: [{id: line.id, quantity: line.quantity - 1}],
                        }}
                      >
                        {(fetcher) => (
                          <>
                            <button
                              type="submit"
                              className="shop-icon"
                              title="Decrease quantity"
                              aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                              disabled={
                                line.quantity <= 1 || fetcher.state !== 'idle'
                              }
                            >
                              <Minus size={15} />
                            </button>
                            <CartFeedback result={fetcher.data} />
                          </>
                        )}
                      </CartForm>
                      <span aria-label={`Quantity ${line.quantity}`}>
                        {line.quantity}
                      </span>
                      <CartForm
                        route="/cart"
                        action={CartForm.ACTIONS.LinesUpdate}
                        inputs={{
                          lines: [{id: line.id, quantity: line.quantity + 1}],
                        }}
                      >
                        {(fetcher) => (
                          <>
                            <button
                              type="submit"
                              className="shop-icon"
                              title="Increase quantity"
                              aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                              disabled={fetcher.state !== 'idle'}
                            >
                              <Plus size={15} />
                            </button>
                            <CartFeedback result={fetcher.data} />
                          </>
                        )}
                      </CartForm>
                    </div>
                    <CartForm
                      route="/cart"
                      action={CartForm.ACTIONS.LinesRemove}
                      inputs={{lineIds: [line.id]}}
                    >
                      {(fetcher) => (
                        <>
                          <button
                            type="submit"
                            className="shop-icon"
                            title="Remove product"
                            aria-label={`Remove ${line.merchandise.product.title}`}
                            disabled={fetcher.state !== 'idle'}
                          >
                            <Trash2 size={17} />
                          </button>
                          <CartFeedback result={fetcher.data} />
                        </>
                      )}
                    </CartForm>
                  </div>
                  {!line.merchandise.availableForSale && (
                    <p role="status">This option is no longer available.</p>
                  )}
                </div>
                <strong>{money(line.cost.totalAmount)}</strong>
              </article>
            ))}
          </div>
          <aside className="shop-cart-summary" aria-label="Order summary">
            <h2>The good part.</h2>
            <dl>
              {subtotal && (
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
              )}
              {savings > 0 && total && (
                <div>
                  <dt>Cart savings</dt>
                  <dd>-{money({...total, amount: String(savings)})}</dd>
                </div>
              )}
              <div>
                <dt>Delivery</dt>
                <dd>At checkout</dd>
              </div>
              {total && (
                <div className="shop-cart-total">
                  <dt>Estimated total</dt>
                  <dd>{money(total)}</dd>
                </div>
              )}
            </dl>
            <p>Taxes and delivery charges are confirmed at checkout.</p>
            {commerceEnabled && cart?.checkoutUrl ? (
              <Form method="post" action="/cart">
                <input type="hidden" name="intent" value="checkout" />
                <button
                  className="shop-button"
                  type="submit"
                  disabled={checkingOut}
                >
                  <LockKeyhole size={17} />
                  {checkingOut ? 'Opening checkout...' : 'Checkout'}{' '}
                  <ArrowRight size={18} />
                </button>
              </Form>
            ) : (
              <>
                <button className="shop-button" disabled>
                  Checkout opens soon
                </button>
                <p role="status">
                  Your bag is saved for this browser. Direct orders are not open
                  yet.
                </p>
              </>
            )}
            <CartFeedback result={actionData} />
            <Link
              className="shop-text-link"
              to={isLoggedIn ? '/account' : '/account/login?return_to=%2Fcart'}
              reloadDocument={!isLoggedIn}
            >
              {isLoggedIn ? 'Your account' : 'Sign in (optional)'}{' '}
              <ArrowRight size={15} />
            </Link>
            {storeDetails.shippingPolicy && (
              <Link
                className="shop-text-link"
                to={`/policies/${storeDetails.shippingPolicy.handle}`}
              >
                Shipping information <ArrowRight size={15} />
              </Link>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
