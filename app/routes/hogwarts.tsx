import {redirect} from 'react-router';
import type {Route} from './+types/hogwarts';
import {giftPath} from '~/data/academy';

/** The gift page's first address. Links already shared keep working. */
export function loader({request}: Route.LoaderArgs) {
  return redirect(`${giftPath}${new URL(request.url).search}`, 301);
}
