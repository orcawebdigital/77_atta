# 77 Chakki Atta shop (frontend + backend in one folder)

- `server.js`: Express + SQLite API (`/api/...`), also serves the website.
- `public/`: the storefront and admin UI (single-page app, plain JS, no build step).
- `public/motion.css` and `public/motion.js`: all animations (preloader, header, hero, marquee, story, product rows, count-up, menu). `app.js` calls `MOTION.page()` after every route render. Only transforms, opacity and clip-path are animated, and `prefers-reduced-motion` turns everything static.

## Run locally
    npm install
    JWT_SECRET=anything ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=strongpass1 npm start
Open http://localhost:3000. Log in with the admin email, then open /admin.

## Before going live
1. Admin > Products: set real prices and stock. Products start at price 0 / stock 0, so they show "Ask for price" and cannot be ordered until you do.
2. Review the Privacy, Terms and Shipping texts (public/app.js, object POL).
3. Set SHIPPING_FLAT / FREE_ABOVE if you charge delivery.

## Orders and payment
Online payment (Razorpay) is NOT integrated yet. A customer places an order (status "pending", payment "unpaid"); you call them to confirm and arrange payment, then mark the order paid and update its status in Admin > Orders. Stock is reduced when an order is placed and restored if you cancel it.

## Deploy on Render
Push this folder to GitHub, then New > Blueprint (render.yaml), or New > Web Service with build `npm install` and start `npm start`. Set ADMIN_EMAIL and ADMIN_PASSWORD. SQLite needs the persistent disk in render.yaml (paid plan); on a free plan data resets on each deploy.

## Not included
Razorpay, email/SMS confirmations, password reset, coupons, multiple saved addresses.


## Split deployment: Vercel frontend + Render backend

- Deploy this repository on Render from the repository root. Use `npm install` and `npm start`. Keep the persistent disk configured in `render.yaml`.
- Deploy the same repository on Vercel with Framework Preset `Other`, Root Directory `.`, Build Command empty, and Output Directory `public`. `vercel.json` provides SPA route fallback.
- After Render creates the service, replace `REPLACE-WITH-YOUR-RENDER-SERVICE.onrender.com` in `public/index.html` with the actual Render hostname (no trailing slash), commit and push.
- Set Render `SITE_URL` to the exact production Vercel URL, e.g. `https://your-shop.vercel.app`.
- Set Render `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and keep the generated `JWT_SECRET`.
- The frontend uses the Render API for `/api/*`; uploaded product images are also served from Render. Built-in product images remain on Vercel.
