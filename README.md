# Avni Arslan — Personal Website

Personal portfolio site with a small admin panel for editing its content.

- **Public page:** hero section, interests, and a contact form protected by Cloudflare Turnstile.
- **Admin panel** (`/admin/login`): edit the hero text, manage interests, read and delete contact messages.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- Tailwind CSS 4
- Prisma 7 with SQLite (`better-sqlite3` adapter)
- NextAuth (credentials provider, JWT sessions) and bcrypt
- Cloudflare Turnstile

## Getting started

Requirements: Node.js 20 or newer.

```bash
npm install
cp .env.example .env      # then fill in the values (see below)
npm run db:migrate        # create the SQLite database
npm run db:seed           # create the admin user, default hero and interests
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin/login.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | SQLite file, e.g. `file:./dev.db` |
| `NEXTAUTH_SECRET` | production | Signs admin session tokens. Generate with `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | production | Public URL of the site, used by NextAuth |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | production | Turnstile site key (development falls back to Cloudflare's test key) |
| `TURNSTILE_SECRET_KEY` | production | Turnstile secret (development falls back to Cloudflare's test secret) |
| `NEXT_PUBLIC_SITE_URL` | recommended | Public URL for canonical/Open Graph links, `robots.txt` and `sitemap.xml` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | Admin account created by `npm run db:seed` (password: 12+ characters) |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build. Prerenders the home page, so `DATABASE_URL` must point at a migrated database. |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed the admin user and default content (skips existing rows) |
| `npm run admin:set-password` | Set the password of `ADMIN_EMAIL` to `ADMIN_PASSWORD` |

## Deploying

1. Set every production variable from the table above. Generate `NEXTAUTH_SECRET` fresh; never reuse a value that was ever committed.
2. Run `npm run db:migrate` before `npm run build`: the build prerenders the home page from the database.
3. Admin edits refresh the home page through `revalidatePath`, so no redeploy is needed for content changes.

Installing with npm 12 or newer: dependency install scripts are blocked unless allowlisted. `package.json` → `allowScripts` permits only `better-sqlite3`, which must compile its native binding.

## Project layout

```
app/            routes: public page, admin pages, API routes
components/     UI components (admin/ holds the admin panel parts)
lib/            auth, database client, shared helpers
prisma/         schema, migrations, seed script
proxy.ts        protects the admin pages (redirects to /admin/login)
```
