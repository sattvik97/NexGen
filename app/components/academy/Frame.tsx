import {useState} from 'react';
import {Link} from 'react-router';
import {Share2, ShoppingBag} from 'lucide-react';
import {useShop} from '~/components/ShopExperience';
import {academy, gift, seo, support} from '~/data/academy';
import {money} from '~/lib/catalog';
import type {GiftProduct} from '~/lib/gift';
import {Art} from './Art';
import {Moth} from './Emblem';

function Wordmark() {
  return (
    <Link to="/" className="ac-wordmark">
      NEXGEN{' '}
      <span>
        TOYS<i>.</i>
      </span>
      <b className="sr-only"> Home</b>
    </Link>
  );
}

export function TopBar() {
  const {cart} = useShop();
  const count = cart?.totalQuantity ?? 0;
  return (
    <header className="ac-topbar">
      <Wordmark />
      <div>
        <a className="ac-link" href="#personalise">
          Send this gift
        </a>
        <Link
          to="/cart"
          className="ac-bag"
          aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}
        >
          <ShoppingBag size={21} aria-hidden="true" />
          {count > 0 && <span aria-hidden="true">{count}</span>}
        </Link>
      </div>
    </header>
  );
}

/** Keeps the purchase one tap away on phones between the hero and the form. */
export function BuyBar({
  product,
  hidden,
}: {
  product: GiftProduct | null;
  hidden: boolean;
}) {
  const price =
    product?.selectedOrFirstAvailableVariant?.price ?? gift.plannedPrice;
  return (
    <aside
      className="ac-buybar"
      aria-label="Buy this gift"
      data-hidden={hidden || undefined}
      {...(hidden ? {inert: ''} : {})}
    >
      <p>
        {money(price)}
        <span>{product ? 'Letter included' : 'Planned price'}</span>
      </p>
      <a className="ac-button" href="#personalise">
        Send this gift
      </a>
    </aside>
  );
}

export function Farewell({url, onShared}: {url: string; onShared: () => void}) {
  const {storeDetails, contactPage} = useShop();
  const [copied, setCopied] = useState(false);
  const policies = [
    storeDetails.shippingPolicy,
    storeDetails.refundPolicy,
    storeDetails.privacyPolicy,
    storeDetails.termsOfService,
  ].filter((policy) => policy != null);

  const share = async () => {
    try {
      if (navigator.share)
        await navigator.share({
          title: seo.socialTitle,
          text: seo.description,
          url,
        });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
      onShared();
    } catch {
      // The visitor closed the share sheet, or the browser refused the clipboard.
    }
  };

  return (
    <footer className="ac-farewell">
      <div className="ac-farewell-scene">
        <Art name="castle-dark" alt="" className="ac-farewell-dark" />
        <Art name="castle-lit" alt="" className="ac-farewell-lit" />
        <div>
          <h2>Who would you send it to?</h2>
          <a className="ac-button" href="#personalise">
            Write Their Letter
          </a>
          <button
            type="button"
            className="ac-link"
            onClick={() => {
              void share();
            }}
          >
            <Share2 size={17} aria-hidden="true" />
            <span aria-live="polite">
              {copied ? 'Link copied' : 'Share this page'}
            </span>
          </button>
        </div>
      </div>

      <div className="ac-footer">
        <div>
          <Wordmark />
          <Link className="ac-link" to="/">
            Back to the main store
          </Link>
        </div>
        <address>
          <h3>Customer support</h3>
          {contactPage && (
            <Link to={`/pages/${contactPage.handle}`}>{contactPage.title}</Link>
          )}
          <a href={`mailto:${support.email}`}>{support.email}</a>
          <p>{support.address}</p>
          {support.instagram && (
            <a href={support.instagram} rel="noreferrer" target="_blank">
              Instagram
            </a>
          )}
        </address>
        <nav aria-label="Policies">
          <h3>Policies</h3>
          {policies.map((policy) => (
            <Link key={policy.handle} to={`/policies/${policy.handle}`}>
              {policy.title}
            </Link>
          ))}
        </nav>
        <div className="ac-footer-academy">
          <Moth />
          <p>
            <i lang="la">{academy.motto}</i>
            <span>{academy.mottoMeaning}</span>
          </p>
        </div>
        <p className="ac-footer-legal">
          &copy; {new Date().getFullYear()} NexGen Toys. {academy.name} is an
          original creation of NexGen Toys. It is not affiliated with, licensed
          or endorsed by any book, film or studio.
        </p>
      </div>
    </footer>
  );
}
