# Mehar Hamza — Full-Stack Web Developer & AI Engineer (FDE)

A cinematic 3D scrollytelling portfolio with a built-in Admin Studio CMS and a Claude-powered "AI Twin" that answers recruiter questions.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · GSAP ScrollTrigger · Lenis · React Three Fiber + drei · Framer Motion · Prisma + PostgreSQL · Cloudinary · Anthropic Claude API

## Quick start

```bash
npm install            # also runs `prisma generate`
cp .env.example .env   # set DATABASE_URL to a Postgres database
npm run setup          # pushes the schema and seeds placeholder content
npm run dev            # http://localhost:3000
```

- Admin Studio: <http://localhost:3000/admin>. In development, if `ADMIN_PASSWORD` is empty, the password is `admin`.
- AI Twin: works immediately in **offline mock mode**. Add `ANTHROPIC_API_KEY` to `.env` to switch to Claude.
- If you skip `npm run setup`, the site still renders from the placeholder data in `src/lib/placeholder.ts`. Admin edits and the contact form need the database.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string (Neon, Supabase, Vercel Postgres, local) |
| `NEXT_PUBLIC_SITE_URL` | prod | Canonical URL for metadata, OpenGraph, sitemap, JSON-LD |
| `ADMIN_PASSWORD` | prod | Admin Studio password |
| `AUTH_SECRET` | prod | 32+ char secret for signing the admin session (`openssl rand -base64 48`) |
| `ANTHROPIC_API_KEY` | no | Enables Claude; otherwise mock mode |
| `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-4-5` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Vercel | Store `/admin` uploads on Cloudinary; if empty, uploads go to `public/uploads` |

In production, `/admin` login is refused (HTTP 503) until both `ADMIN_PASSWORD` and `AUTH_SECRET` are set.

## How the 3D story works

`src/components/story/Story.tsx` pins a full-screen stage for four viewport heights. A single GSAP timeline with `scrub: 1.2`:

1. crossfades the four chapter panels (Identity → Full-Stack Builder → GenAI & Claude → FDE Impact), and
2. tweens `sceneState.progress` from 0 to 3.

`src/components/scene/NeuralScene.tsx` reads `sceneState.progress` every frame. One `THREE.Points` system carries four morph targets as buffer attributes (sphere, lattice, data streams, energy beam). The vertex shader (`shaders.ts`) blends between them with per-particle staggering. Grid lines, the neural core and the beam meshes fade with the same progress value. After the story ends, the canvas dims so the later sections stay readable.

## Project layout

```
prisma/                 schema.prisma, seed.ts
public/placeholder/     generated SVG placeholders (scripts/generate-placeholders.mjs)
public/uploads/         admin uploads (git-ignored)
src/app/(site)/         public page, site layout (Lenis, cursor, noise)
src/app/admin/          login + Admin Studio
src/app/api/            contact, chat, auth, admin CRUD, upload, media
src/components/         scene/, story/, sections/, chat/, admin/, ui/, seo/
src/lib/                data loaders, auth/session, schemas, AI twin prompt + mock
```

## Admin Studio

- **Profile & Story:** portrait (upload or URL), name, headline, badge, chapter texts, metrics, skills and social links.
- **Projects / Certificates / Gallery:** add, edit, delete, and reorder with ↑/↓. Every media field accepts a direct upload or an external URL. Gallery items can be photos or videos and have a bento size.
- **Messages:** contact-form submissions, with read/unread, reply and delete.

Uploads go to `public/uploads/` with random names. Allowed types are JPEG, PNG, WebP, AVIF, GIF, MP4, WebM and MOV; SVG is blocked. Images are capped at 10 MB and videos at 200 MB. Files uploaded after `next build` are served by `/api/media` through a rewrite, with HTTP Range support for video seeking.

## SEO

- Metadata API, including canonical URLs, OpenGraph `profile` and Twitter `summary_large_image`.
- Dynamic OG image (`src/app/opengraph-image.tsx`).
- `sitemap.ts` and `robots.ts`; robots disallows `/admin` and `/api`.
- JSON-LD `@graph` with `ProfilePage` and `Person`, including credentials and work examples.

## Notes

- The rate limiter is in-memory, which is fine for a single instance. Use Redis or Upstash if you scale out.
- **Deploying to Vercel:**
  1. Create a Postgres database and a Cloudinary account.
  2. Add the env vars above in the Vercel project settings.
  3. Run `DATABASE_URL=<prod url> npx prisma db push && DATABASE_URL=<prod url> npm run db:seed` once from your machine.
  4. Deploy. `postinstall` and `build` run `prisma generate`.
- With Cloudinary set, the admin UI gets a signed request from `/api/admin/upload/sign` and uploads files straight from the browser to Cloudinary. That avoids Vercel's 4.5 MB function body limit, so videos work. `/api/admin/upload` also uploads to Cloudinary server-side for small files. Without Cloudinary on Vercel it returns 501, because the filesystem is read-only.
- Logging out clears the cookie. Sessions are stateless JWTs valid for 7 days; rotate `AUTH_SECRET` to revoke all of them.
- The sample gallery videos are public sample clips hosted on Google Cloud Storage. Replace them from `/admin`.
