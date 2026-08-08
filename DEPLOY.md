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
| `PRO_CHECKOUT_PROVIDER_API_KEY` | `/api/checkout` — starting a Pro checkout session (`src/lib/checkout.ts`) | Set this to your billing provider's secret key (e.g. Stripe). The Whop integration has been removed from this codebase — you'll need to implement `functions/api/checkout.ts` for whichever provider you choose next, returning `{ checkoutUrl }`. |
| `PRO_CHECKOUT_WEBHOOK_SECRET` | Verifying the checkout provider's webhook, so `plan` flips to `'pro'` after a successful payment | Matches the signing secret shown in your billing provider's dashboard. |
| `VITE_DISCORD_SERVER_INVITE` | The "Join our Discord" dashboard prompt (`src/components/ui/JoinDiscordPrompt.tsx`) | Full invite URL, e.g. `https://discord.gg/yourcode`. Prompt is hidden entirely if unset. |

### Admin access

There's no separate admin env var — admin status is per-user, stored as `is_admin` on the `profiles` row in Supabase. To make an account an admin, run in the Supabase SQL editor:

```sql
update profiles set is_admin = true where username = 'yourusername';
```

Then `/dashboard/admin` becomes visible for that account and shows total profiles, Pro subscribers, new signups today, suspended accounts, plus user/report/badge management.

### Pro / checkout — what still needs building

Whop has been removed from this codebase (see PR). What's left in place: the UI (`Pricing.tsx`, the onboarding upsell step, the 15-minute "Upgrade to Pro" dashboard nudge) all call `startProCheckout()` in `src/lib/checkout.ts`, which POSTs to `/api/checkout` and expects `{ checkoutUrl }` back. That Cloudflare Pages Function isn't implemented in this repo yet — you'll need to add `functions/api/checkout.ts` (create a checkout session with your chosen provider using `PRO_CHECKOUT_PROVIDER_API_KEY`) and a webhook handler that sets `profiles.plan = 'pro'` on successful payment (using `PRO_CHECKOUT_WEBHOOK_SECRET` to verify the request and `SUPABASE_SERVICE_ROLE_KEY` to write the update).
