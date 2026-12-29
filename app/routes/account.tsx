import {
  data as remixData,
  Form,
  NavLink,
  Outlet,
  useLoaderData,
} from 'react-router';
import type {Route} from './+types/account';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';
import {LogOut} from 'lucide-react';

export function shouldRevalidate() {
  return true;
}

export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

export default function AccountLayout() {
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? `Welcome, ${customer.firstName}`
      : `Welcome to your account.`
    : 'Account Details';

  return (
    <section className="shop-width shop-section shop-account">
      <header className="shop-section-heading">
        <div>
          <p className="shop-label">YOUR ACCOUNT</p>
          <h1>{heading}</h1>
        </div>
      </header>
      <div className="shop-account-layout">
        <AccountMenu />
        <div className="shop-account-pane">
          <Outlet context={{customer}} />
        </div>
      </div>
    </section>
  );
}

function AccountMenu() {
  const linkClass = ({
    isActive,
    isPending,
  }: {
    isActive: boolean;
    isPending: boolean;
  }) =>
    `shop-account-tab${isActive ? ' is-active' : ''}${isPending ? ' is-pending' : ''}`;

  return (
    <nav aria-label="Account navigation" className="shop-account-nav">
      <NavLink to="/account/orders" className={linkClass}>
        Orders
      </NavLink>
      <NavLink to="/account/profile" className={linkClass}>
        Profile
      </NavLink>
      <NavLink to="/account/addresses" className={linkClass}>
        Addresses
      </NavLink>
      <Logout />
    </nav>
  );
}

function Logout() {
  return (
    <Form method="POST" action="/account/logout">
      <button type="submit" className="shop-text-link">
        <LogOut size={17} />
        Sign out
      </button>
    </Form>
  );
}
