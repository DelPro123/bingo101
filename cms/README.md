# Rummy CMS (Next.js 14 + Prisma)

## Run it
```bash
npm install
cp .env.example .env      # set SESSION_SECRET and ADMIN_PHONE (+countrycode)
npx prisma db push
npm run db:seed           # creates the first admin from ADMIN_PHONE
npm run dev               # http://localhost:3000/admin
```
With `SMS_PROVIDER="console"` the login code prints in the terminal. For real SMS set `SMS_PROVIDER="twilio"` and the TWILIO_* values.

## What is where
- Admin: `/admin` (promo codes, games, blog posts, SEO pages, redirects, admin users)
- Login: phone number + 6-digit SMS code (5 min expiry, 5 tries, 3 codes per 10 min)
- Affiliate links: `/go/<game-slug>` (counts clicks, noindex)
- SEO: per-page title, description and image. The SEO pages screen overrides any path, such as `/` or `/blog`
- `/sitemap.xml` and `/robots.txt` are generated from the database
- Redirects: managed in admin, applied in `src/middleware.ts`
- Add a field or a new content type in `src/lib/resources.ts` and `prisma/schema.prisma`

## Production
Use PostgreSQL (change `provider` in the schema, set `DATABASE_URL`), a long random `SESSION_SECRET`, and your real `SITE_URL`.
