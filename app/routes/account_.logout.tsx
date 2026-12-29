import {redirect} from 'react-router';
import {cartSetIdDefault} from '@shopify/hydrogen';
import type {Route} from './+types/account_.logout';

// if we don't implement this, /account/logout will get caught by account.$.tsx to do login
export async function loader() {
  return redirect('/');
}

export async function action({context}: Route.ActionArgs) {
  const response = await context.customerAccount.logout();
  const cartCookie = cartSetIdDefault({maxage: 0})('').get('Set-Cookie');
  if (cartCookie) response.headers.append('Set-Cookie', cartCookie);
  return response;
}
