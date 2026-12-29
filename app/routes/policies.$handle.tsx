import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/policies.$handle';
import {STORE_DETAILS_QUERY} from '~/lib/catalog';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `${data?.policy.title ?? 'Policy'} | NexGen Toys`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Response('No handle was passed in', {status: 404});
  }

  const {shop} = await context.storefront.query(STORE_DETAILS_QUERY, {
    cache: context.storefront.CacheShort(),
  });
  const policy = [
    shop.shippingPolicy,
    shop.refundPolicy,
    shop.privacyPolicy,
    shop.termsOfService,
  ].find((item) => item?.handle === params.handle);
  if (!policy) {
    throw new Response('Could not find the policy', {status: 404});
  }

  return {policy};
}

export default function Policy() {
  const {policy} = useLoaderData<typeof loader>();

  return (
    <article className="shop-policy">
      <Link className="shop-text-link" to="/policies">
        All policies
      </Link>
      <h1>{policy.title}</h1>
      <div
        className="shop-richtext"
        dangerouslySetInnerHTML={{__html: policy.body}}
      />
    </article>
  );
}
