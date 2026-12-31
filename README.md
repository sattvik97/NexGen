# NexGen Toys Storefront

This is the existing Hydrogen storefront, not an uploadable Shopify Liquid theme.
Use this directory as the repository root for builds and deployment. Do not scaffold
a replacement app. Requires Node.js 22 or 24; CI uses Node.js 22.

The project is linked to **Nexgen Hydrogen** on `0yi86v-hy.myshopify.com`.
The redesigned storefront uses the connected Shopify catalogue, prices, media,
variants and cart in the India/INR market. Direct checkout is not enabled.

## Verified catalogue audit

Storefront API audit on 2026-09-23 found 18 published products, priced from
INR 350 to INR 3,999. The catalogue query was fully paginated, not a sample.

| Discovery group  | Published products                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------- |
| RC vehicles      | 1:18 Cyber Truck, 1:64 mini drift car, Drift Car, High-Speed F1 Racing Car, Rock Crawler Car |
| Build & learn    | Dinosaur Self Spell Box, Kids StudyBook, Young Scientist Educational Science Kit             |
| Outdoor play     | 2-wheel kick scooter, Tethered Tennis, Bubble Gun Toy                                        |
| Games            | Fish catching, Hungry Frog Game for Kids, RetroPlay 520 Handheld Gaming Console              |
| Music & movement | Musical Cactus Toy, Dancing Robot Toy, Musical Play Foot Piano Mat                           |
| Action toys      | Soft gel bead shooter, currently sold out                                                    |

- No published anime, sword, drone or helicopter products were found. The retained
  local preview catalogue is not used by the active shopping journey.
- Rock Crawler has three colour variants. All other audited products have one variant.
- Availability is available from Shopify; exact stock counts are not. The current
  API access lacks `unauthenticated_read_product_inventory`, so no counts or scarcity
  claims are shown.
- Shopify returns the shop name as `My Store`. The only native collection is
  `frontpage` (Home page), with no description. Discovery groups are storefront
  filters over actual titles, product types and tags, not newly created Admin collections.
- Product types, SEO overrides and image alt text are largely absent. Explicit
  minimum-age wording was found in five descriptions; no age is inferred from toy type.
- A privacy policy is published. The contact page exists but its body is empty.
  Shipping and refund policies and terms of service are absent.
  Merchant-authored page and policy bodies are displayed
  without locally invented contacts, support hours or delivery promises.

This repository is not a backup of Shopify orders, customers or inventory. Old store
credentials, product IDs and deployment tokens must not be reused.

## Connect this repository

Run from this directory in PowerShell:

```powershell
npm ci
npx shopify hydrogen link
npx shopify hydrogen env pull
```

Complete Shopify login in the browser. Select `0yi86v-hy.myshopify.com` and the
**Nexgen Hydrogen** storefront when prompted. The installed CLI selects stores
interactively and does not support the newer `link --shop` flag.
Review any overwrite prompt so you intentionally replace the old
store settings. Keep passwords and tokens out of chat, source control and screenshots.
The CLI manages the local `.env` file; do not reuse credentials from the deleted store.
Set a strong, unique `SESSION_SECRET` locally and in the Oxygen environment.

## Preview versus live commerce

Keep `NEXGEN_STORE_ENABLED=false` in the local `.env` and Oxygen environment during
prelaunch review. The flag now gates checkout, not the design or data source.
Home, discovery, product pages and the bag always use live Shopify data. Add-to-bag,
quantity changes and removal create real Shopify cart mutations even while checkout
is disabled. They do not place orders.

Checkout requires both `NEXGEN_STORE_ENABLED=true` and published shipping and refund
policies. Legacy cart-permalink checkout shortcuts follow the same gate. Pages carry
`noindex,follow` while checkout is disabled. This is a storefront UX gate, not an
access-control mechanism for Shopify checkout URLs.

Run `npm run dev` from this directory. From the outer Windows workspace, use:

```powershell
npx shopify hydrogen dev --path W:\Shopify\nexgen-hydrogen --port 3001
```

## Customer Accounts And Checkout

The header, mobile menu and footer link to `/account`. Shopify handles customer
authentication via `/account/login` and `/account/authorize`; passwords and sign-in
codes are never collected by this app. Existing customer orders, profile and address
routes use the Customer Account API. Logout is POST-only from the account form and
expires the browser's cart reference along with the customer session; the next visit
starts a fresh bag rather than reusing an account-linked checkout.

The bag offers optional login with `return_to=/cart`; guests can check out without
an account once commerce is enabled. Checkout submits a POST to the cart action,
rechecks the launch flag and nonempty shipping/refund policies, refreshes the India
buyer identity through Hydrogen, rereads the cart, and redirects to Shopify's HTTPS
checkout URL. Errors remain visible in the bag. Payment details stay on Shopify.

The current hosted login test is blocked by **`redirect_uri mismatch`**, not missing
frontend routes. In Shopify Admin, go to Hydrogen > Nexgen Hydrogen > Storefront
settings > Customer Account API > Application setup. Preserve valid existing entries.
For the current stable host, register:

- Callback URI: `https://nexgen-hydrogen-3e7983cd41a385343aa1.o2.myshopify.dev/account/authorize`
- JavaScript origin: `https://nexgen-hydrogen-3e7983cd41a385343aa1.o2.myshopify.dev`
- Logout URI: `https://nexgen-hydrogen-3e7983cd41a385343aa1.o2.myshopify.dev`

When the owned primary domain is connected, also register:

- Callback URI: `https://nexgentoys.in/account/authorize`
- JavaScript origin: `https://nexgentoys.in`
- Logout URI: `https://nexgentoys.in`

Confirm the Customer Account API public client matches this Hydrogen storefront.
The installed Hydrogen SDK rejects account routes on `localhost` with HTTP 400.
For local sign-in, start the supported development tunnel and open its printed HTTPS
URL, not the localhost URL:

```powershell
npx shopify hydrogen dev --path W:\Shopify\nexgen-hydrogen --port 3002 --inspector-port 9231 --customer-account-push
```

This registers the development tunnel with Shopify and may require CLI authentication.
It does not fix the separate production callback allowlist above. Do not disable OAuth
state/PKCE validation to work around either error. See the
[official setup guide](https://shopify.dev/docs/storefronts/headless/building-with-the-customer-account-api/hydrogen).

After configuring the allowlist, test sign-in and return to bag, profile updates,
addresses, order history, sign-out, and guest/signed-in checkout. The merchant must
enter any verification code directly and perform the agreed checkout test. The
automated checkout tests use mocks; they do not prove live payment readiness.

## Merchant content

Manage titles, descriptions, images, videos, variants, prices, availability and SEO
in Shopify Admin, and publish products to the Hydrogen sales channel. Real published
handles are used directly; old preview-only handles are not mapped to unrelated toys.
The published `contact` page includes an embedded Formspree form even when its Shopify
body is empty, and its footer link appears whenever the page exists. Other page bodies
remain merchant-managed. The storefront does not invent a support address.

### Contact Form

`/pages/contact` uses the official `@formspree/react` client and the merchant-supplied
public endpoint `https://formspree.io/f/mdekzykj`. The approved fallback contact is
`toys.nexgen@gmail.com`. No email password or API key is stored in the app. Messages
go directly to Formspree, not through Shopify or an application email relay.

The form includes required name/email/message fields, browser length limits, optional
order number, a Formspree `_gotcha` spam trap, pending state and provider error feedback.
Native POST is the no-JavaScript fallback; that flow uses Formspree's hosted response.
The embedded success state requires the provider's accepted-submission response and
does not claim inbox delivery. Browser validation is not a server-side security boundary;
Formspree is responsible for server-side validation, request limits and spam filtering.
Verify its spam protection, recipient verification, domain restrictions and plan quota
in the Formspree dashboard before launch. Do not disable provider protections for tests.

One merchant-authorized live test on 2026-09-24 returned HTTP 200 with `ok: true` and
displayed success. Gmail receipt remains for the merchant to confirm. Browser checks
also covered mocked validation/rate-limit failures and success, retained input on
failure, required fields, and 390px/1440px layout. No additional live messages were sent.
The contact-form follow-up was deployed on 2026-09-24 as
`01m37w5bqgec9abf9t60y28egv`. The public contact page returned HTTP 200, and a mocked
submission verified the deployed success state without sending another email.
Shopify policy publication, inbox receipt confirmation and checkout readiness remain
pending; the checkout flag was not changed.

Review the Shopify privacy policy to disclose enquiry processing through Formspree;
the form links both privacy policies and warns against sending passwords/card details.
There is no attachment upload, automatic reply or promised response time.

Oxygen development needs `@formspree/react` in `ssr.optimizeDeps.include` because its
dependency tree includes CommonJS code. Restart the dev server after installing it if
Vite serves a stale React module graph. The clean preview used port 3002.

### Magical Gift Page

`/lanternmere` is a standalone landing page for a personalised wand gift. It has its own
header, footer and stylesheet, so the rest of the store is unaffected. Names, copy, box
contents and the planned price live in `app/data/academy.ts`. The page's first address,
`/hogwarts`, redirects there.

**It sells the Shopify product** with the handle `magical-gift-experience`. Price, stock
and photos come from Shopify. Set the product to draft, or take it off the **Nexgen
Hydrogen** channel, and the page goes back to "not on sale yet". No code change is needed.

- Publish it to that channel only. Every other channel would sell it without its letter.
- Shopify's price always wins. The INR 2,499 in the config is only shown, labelled as a
  planned price, while no product is published.
- The metafields below fill in the box contents, age and safety answers, and add to the
  answer about how the wand works.
- Only items marked `packed` in `app/data/academy.ts` are shown or promised. The
  certificate is finished but switched off. Set it to `true` once one goes in every box.
  `cardsPacked` is how many of the 12 spell cards each box holds.
- Flash paper is not in the box, and the page says so wherever it says what is. It is made
  of nitrocellulose, which PESO lists as an explosive, so do not pack or sell it without
  PESO's approval. If the wand arrives from the supplier with some, take it out first.
- Lanternmere Academy, its staff, crest, letter, certificate and Latin spells are original.
  The wand in the illustrations is an original design too, and the page says the real one
  looks different.
- The order of the product's photos matters. The first is used in the store, the bag and at
  checkout, so keep its background white. The second appears beside the price. Up to three
  more appear under the illustrated wand.
- The fire scene is an illustration and is labelled as one. The first video in the
  product's media appears below it, under "See it for real". Its caption says nothing has
  been added, so upload unedited footage of the wand being sold, not another brand's.
- The names, the address written on the letter and the message are checked on the server
  and saved on the cart line as `Letter to`, `Found at`, `Street`, `Town`, `From` and
  `Message`. That address is only for the letter; delivery uses the address given at
  checkout. Only characters the letter's typefaces can draw are accepted, so Hindi and
  emoji are declined for now.
- `Register no.` is added to the same cart line. It is worked out from the name, so one
  name always gets one number, and two people can share a number. It is decoration, not an
  order reference. Print it on the letter.
- All of these show in the bag, at checkout and on the order, which is where whoever
  prints the letter reads them.
- The gift cannot be bought without its letter: its product page, quick add and
  `/cart/add` all lead back to this page.

Before promoting it:

1. Clear the academy name for public use. The page uses an original academy, emblem and
   artwork, and stays `noindex` until `clearedForIndexing` is set to `true`. To change the
   URL, rename `app/routes/lanternmere.tsx` and update `giftPath`; a test checks that they
   match. To change the name, edit `academy` in `app/data/academy.ts` and
   replace the letter and certificate pictures, which have the name printed on them.
2. Check that personalised orders can still meet the published dispatch time, and compare
   the three steps in `firing` in `app/data/academy.ts` with the instructions supplied with
   the wand.
3. Ask Razorpay whether it accepts a wand that throws fire.
4. Add sharper photos of the wand to the product, and replace the illustrations in
   `app/assets/academy` with product photography. The page labels them as illustrations.
5. Add the Instagram URL in `app/data/academy.ts`. The footer link appears once it is set.

Fonts are self-hosted under the SIL Open Font License (`app/assets/academy/fonts`).

### Product Metafields

Optional product metafields must be readable by the Storefront API:

| Namespace and key           | Shopify type             | Display                                                                                 |
| --------------------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `custom.recommended_age`    | `single_line_text_field` | Age label and filter; an explicit minimum such as `8+ years` also supports age searches |
| `custom.specifications`     | `multi_line_text_field`  | Product specification accordion                                                         |
| `custom.box_contents`       | `multi_line_text_field`  | Included-items accordion                                                                |
| `custom.safety_information` | `multi_line_text_field`  | Safety and care accordion                                                               |

Only enter manufacturer-verified information. Missing fields are omitted. Age falls
back to explicit minimum-age phrases in the Shopify description, not a category guess.
Minimum age is not an upper-age suitability guarantee. Compact product highlights quote
listed scale, control frequency, drive, charging or display details. No performance,
certification, ratings, reviews or savings are fabricated.

Search combines Shopify product matches with current-catalogue matching and explicit
age/budget intent. Budgets are exclusive: "under 1,000" excludes a price of 1,000.
Saved handles persist locally, but displayed saved-product prices come from Shopify.
Recently viewed items are stored for the browser session. The complete catalogue is
loaded for instant discovery; revisit server-side filtering before substantial growth.
Native collection pages currently retrieve up to 100 products.

## Launch checklist

Approved shipping inputs, remaining policy decisions, release gates and the organic
traffic plan are tracked in [LAUNCH.md](LAUNCH.md). Drafts there are not published policies.

- Verify the business name, published contact details and all product content in Admin.
- Publish merchant-approved shipping, refunds and terms. Do not invent policy content.
- Configure shipping zones/rates, taxes, payments, customer accounts and inventory.
- Test actual checkout, delivery charges, discounts, payment and order confirmation in
  an authorized test environment before enabling the flag.
- Review the Oxygen environment, credentials, URL privacy, public domain and redirects.
  The redesign was deployed on 2026-09-23. The stable Oxygen URL is publicly reachable,
  but checkout remains closed and the custom domain is not verified. See LAUNCH.md.
- Confirm privacy/consent requirements and public-domain canonical/SEO behavior before launch.

## Validate and deploy

```powershell
npm test
npm run typecheck
npm run build
npx shopify hydrogen deploy
```

Deployment is a separate, explicit step, not part of local validation. Automated unit
tests cover catalogue taxonomy, explicit-age extraction, product facts and gift queries.
Local browser checks covered real variants, cart mutations/totals, sold-out and missing
products, saved-item persistence, search/filters, published policies and sitemap/robots.
Home, discovery, a long-title product and cart passed structural responsive checks at
375, 768, 1024, 1440 and 1920px. These checks are not a full accessibility certification
or a measured Core Web Vitals audit. No purchase or payment was submitted.

For the first deployment, select a Preview environment. Configure its environment
variables before testing. Only connect the production domain after checkout and
mobile/desktop checks pass.

The GitHub Actions workflow is manual (`workflow_dispatch`) to prevent accidental
deployment while replacing the store. Generate a deployment token for the intended
new Oxygen environment and save it in GitHub Actions secrets as
`SHOPIFY_HYDROGEN_DEPLOYMENT_TOKEN`. Do not use the old store-specific token.
Commit/push the reviewed changes yourself, then run **NexGen Storefront** from Actions.
If Shopify generates another deployment workflow when linking GitHub, keep only the
intended workflow enabled to avoid duplicate deployments.

Official connection guide:
https://shopify.dev/docs/storefronts/headless/hydrogen/getting-started
