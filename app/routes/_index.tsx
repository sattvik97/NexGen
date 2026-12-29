import type {Route} from './+types/_index';
import {ShopHome} from '~/components/ShopExperience';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'NexGen Toys | RC Cars, Games & Curious Little Builds'},
    {
      name: 'description',
      content:
        'Find your kind of fun at NexGen Toys. Shop RC vehicles, science kits, musical toys, outdoor play and games. Find a gift by interest and budget.',
    },
  ];
};

export default function Homepage() {
  return <ShopHome />;
}
