# Cosmetics store

Online cosmetics store for Morocco, built with Next.js and Payload CMS in one project.

## Store facts

- Name: Cosmeticsa (no logo yet). It is set in /admin (Store); `SITE_NAME` in `.env` is only the starting value. Never invent a brand.
- Market: Morocco. Currency: Moroccan dirham (MAD).
- Language: French at launch. Arabic may come later, so:
  - turn on Payload localization from the start, with `fr` only, and mark text fields `localized: true`;
  - use logical CSS (`ms-`, `pe-`, `start-`, `text-start`), never left/right versions;
  - keep interface text in one dictionary, not inside components.
- Payment: cash on delivery only. No card payment, no Stripe.
- Hosting: the owner's VPS, with Coolify. `Dockerfile` builds the site without a database; new migrations run when it starts (`prodMigrations`); `/next/health` is the health check; steps in `docs/coolify.md`.

## Stack

- Payload 3.97.0 and its ecommerce plugin, exact versions. The plugin is in beta: do not upgrade without asking. Do not use Payload 4.
- Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL 15, pnpm.
- Node 24.24.0, downloaded by pnpm for this project (`devEngines` in `package.json`).
- Started from the official Payload ecommerce template. Keep its cart, orders, accounts and checkout logic; replace its storefront design.
- Payload help: `.claude/skills/payload/SKILL.md`, then its `reference/` folder.

## Commands

- `docker compose up -d` starts the database (port 5433, this computer only)
- `pnpm dev` runs the site at http://localhost:3000 and the admin at /admin
- `pnpm build` makes a production build
- `pnpm exec tsc --noEmit` checks types
- `pnpm exec eslint .` checks code style. One template file (`ui/carousel.tsx`) still has an old error; new code must have none.
- `pnpm test:int` tests access rules and calculations on a separate database, `cosmetics_test`
- After any schema change: `pnpm generate:types`, `pnpm payload migrate:create <name>`, `pnpm payload migrate`. Automatic schema push is off.
- `pnpm seed` adds sample content to an empty store. It never overwrites and creates no users.
- `pnpm generate:importmap` after adding an admin component

Other containers on this computer belong to other projects. Never stop, change or remove them.

## Secrets

Secrets live in `.env`, which git ignores. Document new variables in `.env.example` without real values.

## Data model

Everything below is editable in /admin, never hardcoded.

- Products: title, slug, brand, categories, concerns, skin types, gallery, short description, price, compare-at price, size variants (own price, stock, SKU), badge, trust icons, Detail / Benefits / How to use / Ingredients, related products, SEO
- Categories: name, slug, image, description, parent category, SEO
- Brands: name, slug, logo, description, SEO
- Concerns, Skin types: used as filters
- Reviews: product, customer, rating, text, photos, verified buyer, helpful votes, approval status
- FAQs, Blog posts, Pages
- Orders, customers' saved addresses
- Globals: delivery (fee, free delivery amount, email for new orders), announcement bar, header menu, footer, newsletter, social links

Discount %, average rating and review counts are calculated, never typed in.

## Access rules

- Visitors see only published products and approved reviews.
- Customers see only their own orders, addresses and wishlist.
- Only admins edit the catalog and approve reviews.
- "Verified buyer" is set from real orders, never by the customer.
- Prices, stock and totals are always checked on the server.
- Payload's Local API skips access control unless `overrideAccess: false` is passed. Pass it whenever acting for a visitor or customer.

- Any new collection with versions needs `readVersions: adminOnly`; without it every signed-in customer can read drafts.
- The first account created in /admin becomes the admin. Sign-up on the site stays closed until it exists, so no visitor can take it.

## Pages

- `/`: hero slider, sections chosen in /admin, newsletter, social gallery
- `/shop`, `/category/[slug]`, `/brand/[slug]`, `/offers`: one shared listing layout
- `/product/[slug]`: gallery, variants, reviews, related products, FAQ
- `/cart`, `/checkout`, `/account`, `/wishlist`, `/search`, `/blog`, `/blog/[slug]`, `/about`

How the listing pages work (Phase 4):

- `src/components/Listing` is the one shared page; a route only gives it a title and a scope (category, brand or on sale).
- `src/lib/listing/filters.ts` holds the address words (`categorie`, `marque`, `besoin`, `peau`, `offre`, `tri`, `page`, `q`); `findProducts.ts` builds the database query.
- Home page: `home` global. `slides` is the slider (a photo for computers and one for phones), `sections` are blocks the owner can add, remove and drag (`src/globals/Home/sections.ts`, drawn by `src/components/Home/Sections.tsx`). Ratings and reviews there are real and calculated. Shop and offers headings: `listings` global. Newsletter addresses: `subscribers` collection, admins only, filled by the form's server action.
- Do not add `loading.tsx` to category or brand pages: unknown addresses would answer 200 instead of 404.
- Scripts run outside Next cannot refresh the site's cache. Restart the dev server and delete `.next` after them.

How the product page works (Phase 5):

- `src/app/(app)/product/[slug]` puts together `src/components/ProductPage` and `src/components/Reviews`. Old `/products/...` links redirect to it.
- `src/lib/product/getProduct.ts` turns sizes into "offers" (price, old price, stock). The chosen size is in the address as `?format=200-ml`. A gallery photo linked to a size shows when that size is chosen.
- `src/lib/reviews` finds, saves and votes on reviews; `src/components/Reviews/actions.ts` is what the browser calls. Writing and voting need an account.
- `src/hooks/syncVerifiedReviews.ts` updates "Achat vérifié" when an order becomes completed, changes or is deleted.
- The browser makes review photos smaller before sending them (limit in `next.config.ts`: 6 MB per request; the web server in front must allow it too).
- Do not name a new folder like an old one with different capitals: Windows treats them as the same.

How ordering and accounts work (Phase 6):

- The order form asks only for phone, name, address and an optional email. The owner decided this: do not add fields without asking. So there is one delivery fee for all Morocco.
- `src/lib/orders/placeOrder.ts` is the only way to order. It replaces the plugin's payment step (which needs an email, ignores the stock of sizes and keeps no copy of prices). It reads the catalog as a visitor, compares the total the customer saw with the real one, allows one order per cart and five orders per phone per hour.
- `src/collections/Orders/hooks.ts` copies product names and prices into the order and computes its total. `src/lib/stock.ts` takes items out of stock when an order is saved, and puts them back when it is cancelled or refunded. Deleting an order does not: cancel it first.
- Keep `FOR NO KEY UPDATE` in `stock.ts`: a full lock makes simultaneous orders block each other.
- A guest opens an order with its private link (`?token=`). A customer sees only their own.
- Accounts: `src/components/Account` (forms and server actions), `requireUser` for pages that need sign-in. Never use `window` redirects to an address that did not pass `getSafeRedirect`.
- Wishlist: a cookie (`favoris`) for visitors, `users.wishlist` for customers. They merge at sign-in, like the carts.
- Emails (order confirmation, new order, forgotten password) are only sent when `SMTP_HOST` is set. Without it, "forgot password" says it is not available.

## Behaviour

- Filters: category, brand, concern, skin type, special offers. They combine, live in the URL, run on the server and show a live result count.
- Sort: featured, newest, price, rating.
- Changing size updates price, stock and SKU.
- An edit in /admin appears on the site without a redeploy.
- Design the empty, loading, error and out-of-stock states too.

## Design

Reference images are in `docs/design`, on the owner's computer only (git ignores them; the GitHub repository is public). They override any skill's own style advice. They are for local reference: do not publish them, or copy the mockup's name, brands or photos. Use neutral placeholders.

- Colours measured from the images: purple `#41334E`, light green `#E8F0CE`, star green `#BACF7A`, image background `#F6F9F6`. They are tokens in `src/app/(app)/globals.css`: use `bg-primary`, `bg-highlight`, `text-star`, `bg-surface`.
- Fonts matched to the images by measurement: Prata with -0.024em spacing for headings, Figtree for text. The owner asked for these exact fonts.
- One light theme, no dark mode.
- Interface text goes in `src/i18n/fr.ts`; store name and logo come from the Store global.
- Pill buttons and badges, thin dividers, generous white space.
- Product card: green background and Add to Cart on hover on desktop; button always visible on mobile.
- 4 columns on desktop, 3 with filters open, 2 on mobile.
- Check layouts at 1440px and 390px.

## Phases

Stop after each phase, show the result and wait for the owner's OK.

1. Install, site and /admin running locally, this file
2. Collections, globals, access rules, seed data (12 products, 5 categories, 4 brands)
3. Design tokens, header, footer, product card
4. Home and listing pages with filters
5. Product page with variants and reviews
6. Cart, checkout, accounts, wishlist
7. Search, blog, about, SEO, performance, accessibility, deployment

## Done means

- Adding a brand, category or product in /admin creates its page and filter option with no code change.
- Layout matches the reference images at 1440px and 390px.
- A test order works from product page to confirmation and shows in /admin.
- No TypeScript errors; the production build passes.

## Working rules

- Ask before any decision that is expensive to change later.
- At the end of each phase, report what works, what was tested and what is missing. Do not say something works unless you ran it.
