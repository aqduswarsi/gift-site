# gifutori

gifutori creates personalized digital gifts. The creator sees a free preview, accepts the terms, and receives a shareable link after payment is captured. Every gift uses the same Next.js deployment with a URL such as `/her-garden/<code>` or `/her-photo/<code>`.

## Run and deploy

1. Install dependencies with `npm ci`. Copy the variable names from `.env.example` into `.env.local` for development and into the deployment's environment for production.
2. Set `MONGODB_URI` to the Atlas cluster URI. The database user needs read/write access to the `gifts` database. Allow outbound access from the app's host in Atlas. For growing deployments, index `{ category: 1, slug: 1 }`, `{ orderId: 1 }`, and `{ expiresAt: 1 }` on `giftly_gifts`.
3. Set the Cloudinary cloud name and server API credentials. The app uploads photos under `giftly/` using authenticated requests and removes expired assets with CDN invalidation.
4. Configure Razorpay with test keys first. Enable automatic capture, set the webhook to `https://YOUR_DOMAIN/api/razorpay/webhook`, subscribe to `payment.captured`, and set its secret as `RAZORPAY_WEBHOOK_SECRET`. Switch to live keys and the live webhook only after verifying the full payment and recipient flow.
5. Run `npm run dev` for development or `npm run build` and `npm start` on a host with commercial-use support. Configure the public hostname on the host so that checkout returns links on the intended domain.
6. Set `CRON_SECRET` and schedule `GET /api/cron/expire` with `Authorization: Bearer <CRON_SECRET>`. The Vercel schedule is daily at 03:00 UTC (08:30 IST). On another host, configure an equivalent daily scheduler. Unpaid drafts expire 30 minutes after upload. The next daily run streams expired records in groups of ten, checking for delayed captures before deletion. Monitor execution time against the 300-second function limit. Monitor 503 responses and investigate unresolved captures. Failed deletions retry on subsequent runs. Paid links stop opening at expiry. Cleanup strips names, messages, and photos while retaining payment and expiry totals.
7. Set `GIFTLY_ADMIN_PASSWORD` to enable `/admin` with username `admin`. The dashboard shows active and expired gifts, tracked photo storage, and captured sales before fees or refunds.

Set each template’s rupee price, name, scene, description and demo content in lib/catalog.ts. Home, About, Pricing, editor and order creation read this catalog. For a new animation, add its renderer in components/gift-scene.tsx and the appropriate editor controls in components/composer.tsx. The link lifetime is defined in lib/gifts.ts and displayed on /terms. When revising the terms, update termsVersion in lib/catalog.ts.

## Template assets

The garden runs as an isolated Vite app to keep its React 18 renderer separate from Next.js. To rebuild the bundled public/valley files, run npm ci and npm run build inside garden-src. The flower textures are in public/garden and public/night. The adapted ASCII renderer and its MIT license are in public/portrait.

Preview images are local copies from Unsplash.
- https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900&q=85
- https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1100&q=85
