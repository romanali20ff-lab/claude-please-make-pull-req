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
