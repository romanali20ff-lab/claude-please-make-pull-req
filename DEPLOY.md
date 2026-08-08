# Deploying this project (GitHub + Cloudflare Pages)

This is a Vite + React + TypeScript site, ready for Cloudflare Pages.

## 1. Push to GitHub

```bash
cd yourpage-fixed
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

(Create the empty repo on GitHub first, then use the URL it gives you.)

## 2. Connect to Cloudflare Pages

1. Go to the Cloudflare dashboard → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Authorize GitHub and select your repository.
3. Set the build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add any environment variables your app needs (e.g. Supabase keys) under **Settings → Environment variables**.
5. Click **Save and Deploy**.

## 3. Connect your custom domain

1. In the Pages project, go to **Custom domains** → **Set up a custom domain**.
2. Enter your domain (e.g. `yourdomain.com`).
3. If your domain's DNS is already on Cloudflare, it will add the CNAME automatically. Otherwise, add the CNAME record Cloudflare shows you at your DNS provider.
4. Wait for DNS/SSL to activate (usually a few minutes).

## Notes

- `public/_headers` and `public/_redirects` are already included for Cloudflare Pages routing/headers.
- `functions/api/domain/verify.ts` is a Cloudflare Pages Function — it will deploy automatically since it's in the `functions/` folder.
- Don't commit `.env` files — set secrets in the Cloudflare Pages dashboard instead.

## Environment variables

Set these under **Cloudflare Pages → Settings → Environment variables** (Production and Preview). `VITE_*` vars are exposed to the browser bundle at build time; the rest stay server-side and are only readable by Pages Functions.

| Variable | Required for | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | Everything (auth, profiles, admin) | Your Supabase project URL. |
| `VITE_SUPABASE_ANON_KEY` | Everything | Supabase anon/public key. |
| `VITE_GOOGLE_CLIENT_ID` | "Sign in with Google" | OAuth client ID from Google Cloud Console. |
| `GOOGLE_CLIENT_SECRET` | `functions/api/oauth/google-token.ts` | Server-side only — exchanges the OAuth code for a token. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side profile/plan writes (checkout webhook, admin actions run from Functions) | Never expose with a `VITE_` prefix. |
| `PRO_CHECKOUT_PROVIDER_API_KEY` | — | Superseded — see Stripe vars below. |
| `STRIPE_SECRET_KEY` | `/api/checkout` (`functions/api/checkout.ts`) | Your Stripe secret key (`sk_test_...` / `sk_live_...`). |
| `STRIPE_PRO_PRICE_ID` | `/api/checkout` | The Price ID (`price_...`) for the $6/mo Pro plan — create it once in Stripe Dashboard → Products. |
| `STRIPE_WEBHOOK_SECRET` | `/api/stripe-webhook` (`functions/api/stripe-webhook.ts`) | Signing secret shown when you add the webhook endpoint in Stripe Dashboard → Developers → Webhooks. Point it at `https://yourdomain.com/api/stripe-webhook`, subscribed to `checkout.session.completed` and `customer.subscription.deleted`. |
| `PUBLIC_SITE_URL` | `/api/checkout` | e.g. `https://yourpage.lol` — used to build the Stripe success/cancel redirect URLs. Falls back to the request origin if unset. |
| `SUPABASE_URL` | `/api/stripe-webhook`, `/api/domain/verify` | Same value as `VITE_SUPABASE_URL`, without the `VITE_` prefix (server-side Functions read plain env vars, not Vite-prefixed ones). |
| `SUPABASE_SERVICE_ROLE_KEY` | `/api/stripe-webhook`, `/api/domain/verify`, admin actions | Service role key — bypasses RLS to flip `profiles.plan`. Never expose with a `VITE_` prefix. |
| `VITE_DISCORD_SERVER_INVITE` | The "Join our Discord" dashboard prompt (`src/components/ui/JoinDiscordPrompt.tsx`) | Full invite URL, e.g. `https://discord.gg/yourcode`. Prompt is hidden entirely if unset. |

### Admin access

There's no separate admin env var — admin status is per-user, stored as `is_admin` on the `profiles` row in Supabase. To make an account an admin, run in the Supabase SQL editor:

```sql
update profiles set is_admin = true where username = 'yourusername';
```

Then `/dashboard/admin` becomes visible for that account and shows total profiles, Pro subscribers, new signups today, suspended accounts, plus user/report/badge management.

### Pro / checkout

Whop has been removed. Checkout now runs on Stripe: `functions/api/checkout.ts` creates a Stripe Checkout subscription session (needs `STRIPE_SECRET_KEY` + `STRIPE_PRO_PRICE_ID`), and `functions/api/stripe-webhook.ts` verifies Stripe's signature and flips `profiles.plan` to `'pro'` on `checkout.session.completed` (back to `'free'` on `customer.subscription.deleted`) using `SUPABASE_SERVICE_ROLE_KEY`. To go live: create the $6/mo Price in Stripe, set the four Stripe-related env vars above, and add the webhook endpoint in the Stripe dashboard. If you'd rather use a different provider, swap the internals of those two files — `src/lib/checkout.ts` and the rest of the app don't need to change, since they just call `/api/checkout` and expect `{ checkoutUrl }` back.
