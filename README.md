# Khayal Ismayilzada — AI Engineer Portfolio

Source code of [khayaliszade.com](https://www.khayaliszade.com), my personal portfolio:
projects with their architecture, education, certificates, a CV and a contact form,
in English and Azerbaijani.

The site is fully static and has no backend. All content lives in a few data files, so
updating it rarely means touching a component.

## What's on the site

- **Project cards** with two tabs, an architecture diagram and screenshots, plus a
  category filter. Diagrams are drawn as SVG from data and open full screen.
- **A page for every project** at `/projects/<slug>`: the problem, the idea, an animated
  step-by-step walkthrough of the architecture, key numbers, design decisions and the
  command to run it locally.
- **Education and certificates**, newest certificates first, with links to the documents
  and to the issuer's verification page.
- **Contact form** sent through [Web3Forms](https://web3forms.com), with a honeypot field,
  length limits and a cooldown between messages.
- **English and Azerbaijani**, switched from the navbar. A string without a translation
  falls back to English.
- **Light and dark themes** in a warm paper palette. The first visit follows the system
  setting, and the choice is remembered after that.
- **A terminal-style 404 page** that lists every page that does exist.
- **Reduced motion** is respected by the walkthrough, the logo and the 404 page.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, static pages) and React 19
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS 3](https://tailwindcss.com), with colors defined as CSS variables
- [Lucide](https://lucide.dev) icons; Bricolage Grotesque and Geist, both self-hosted
- Hosted on [Vercel](https://vercel.com), with Vercel Analytics

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

`NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in `.env.local` is only needed for the contact form.
Everything else works without it.

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the development server         |
| `npm run build` | Type check and build for production  |
| `npm run start` | Serve the production build           |
| `npm run lint`  | Run ESLint                           |

## Project structure

```
├── app/
│   ├── page.tsx               # Home page, all sections in order
│   ├── projects/[slug]/       # Project pages
│   ├── not-found.tsx          # 404 page
│   ├── opengraph-image.tsx    # Social preview image
│   ├── sitemap.ts, robots.ts
│   ├── layout.tsx             # Fonts, metadata, theme and language providers
│   └── globals.css            # Color variables for both themes
├── components/                # Sections, project cards, diagrams, walkthrough, toggles
├── data/
│   ├── portfolio.ts           # Site content: profile, projects, education, certificates
│   └── projectDetails.ts      # Text of the project pages
├── lib/
│   ├── i18n.ts                # Azerbaijani strings and the translate helper
│   └── i18n-projects.ts       # Azerbaijani strings for project pages and the 404 page
├── cv/                        # HTML source of the CV
├── public/                    # CV, diploma, certificates, screenshots, fonts
└── next.config.mjs            # Security headers and redirects
```

## Editing content

English text in the data files is the source of truth. Translations are keyed by the exact
English string, so when a sentence changes, its key in `lib/` has to change with it.

**Add a project**

1. Add an entry with a unique `slug` to `projects` in `data/portfolio.ts`.
2. Add an entry under the same `slug` to `data/projectDetails.ts`.
3. Put screenshots in `public/projects/` (1600x1000 JPG works best).
4. Add the Azerbaijani strings to `lib/i18n-projects.ts`.

The project page and its sitemap entry are created from the `slug`. When renaming a
project, add a redirect from the old address in `next.config.mjs`.

**Add a certificate**

Put the PDF or image in `public/certificates/` and add an entry to `certifications` in
`data/portfolio.ts`. The site sorts them by date.

**Update the CV**

Edit `cv/cv.html` and print it to `public/cv.pdf`. The steps are in
[`cv/README.md`](cv/README.md).

## Security headers

`next.config.mjs` sets a Content Security Policy and the other security headers for every
page. Only this origin and the Web3Forms endpoint are allowed, so a new third-party service
has to be added to the policy before the browser will load it.

## Deployment

The site runs on Vercel. For a deployment of your own:

1. Set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in the project's environment variables.
2. Change `identity.siteUrl` in `data/portfolio.ts`. Metadata, `robots.txt` and the sitemap
   use it.
3. Change `Access-Control-Allow-Origin` in `next.config.mjs` to the same address, and the
   domain drawn on the social preview in `app/opengraph-image.tsx`.
