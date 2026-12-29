import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/policies._index';
import type {PoliciesQuery, PolicyItemFragment} from 'storefrontapi.generated';

export async function loader({context}: Route.LoaderArgs) {
  let policies: Array<{id: string; title: string; handle: string}> = [];
  try {
    const data: PoliciesQuery = await context.storefront.query(POLICIES_QUERY);
    const shopPolicies = data.shop;
    policies = [
      shopPolicies?.privacyPolicy,
      shopPolicies?.shippingPolicy,
      shopPolicies?.termsOfService,
      shopPolicies?.refundPolicy,
      shopPolicies?.subscriptionPolicy,
    ].filter((p): p is PolicyItemFragment => p != null);
  } catch {
    policies = [];
  }

  return {policies};
}

export default function Policies() {
  const {policies} = useLoaderData<typeof loader>();

  return (
    <section className="shop-policy">
      <p className="shop-label">THE DETAILS THAT MATTER</p>
      <h1>Store policies</h1>
      <div className="shop-policy-list">
        {policies.map((policy) => (
          <Link key={policy.id} to={`/policies/${policy.handle}`}>
            {policy.title}
          </Link>
        ))}
      </div>
      {policies.length === 0 && (
        <p>Store policies will be published before direct orders open.</p>
      )}
    </section>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        id
        title
        handle
      }
    }
  }
` as const;
