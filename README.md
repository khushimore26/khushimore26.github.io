# Portfolio

A long-scroll, graphic story site. Static output — no backend, no database,
no paid services.

Built with [Astro](https://astro.build), GSAP and Lenis.

## Run it

```bash
npm install      # once
npm run dev      # http://localhost:4321
npm run build    # static files → dist/
npm run preview  # preview the production build
```

## What's where

```
src/
  pages/index.astro          ← the story page (all your chapters)
  pages/manifesto.astro      ← manifesto
  pages/projects/index.astro ← project grid
  pages/projects/[...slug].astro ← project detail
  components/Nav.astro       ← fixed nav (inverts against the background)
  components/Media.astro     ← blue duotone image frame
  content/projects/*.md      ← one file per project
  styles/global.css          ← colours, type, layout
  scripts/site.ts            ← smooth scroll + word reveals + parallax
public/
  images/01–06.svg           ← story placeholders (replace these)
  covers/*.svg               ← project placeholders (replace these)
```

## Edit the text

All of it is in `src/pages/index.astro`, as plain HTML paragraphs.
Search for the chapter names: `Begin`, `The Detour`, `Graduate School`,
`First Studio`, `Bad Experience`, `Another Story`, `Recognition`, `Contact`.

Each chapter uses one of the offset classes (`offset-a`, `offset-b`,
`offset-c`, `offset-d`) to place the text column differently. Change the class
to change the layout of that chapter — that is the whole trick of the design.

Add `data-split` to a paragraph to get the word-by-word reveal.

## Replace the images

Story images:

1. Drop your file into `public/images/` (e.g. `portrait.jpg`).
2. In `index.astro`, change `src="/images/01.svg"` to `src="/images/portrait.jpg"`.
3. Delete `note="Image 01 — replace"` from that `<Media>` tag.

Project covers: change `cover:` in each `src/content/projects/*.md` file.

Aim for 1600–2000 px wide. The blue duotone is done in CSS
(`mix-blend-mode: luminosity` over the blue background), so **any** photo will
turn blue automatically. To keep a photo in full colour, add this to
`global.css`:

```css
.media--colour img { mix-blend-mode: normal; filter: none; }
```

and use `<Media ... class="media--colour" />`… or simply remove the blend rules
from `.media img` if you want every image in colour.

## Deploy free, forever — GitHub Pages

This is the free-forever option, and it keeps code + hosting in one place.

1. Create a repo on GitHub.
   - **User site (recommended):** name it exactly `<username>.github.io`.
     The site will live at `https://<username>.github.io/`.
   - Project site: any name, e.g. `portfolio`. Then set `base: '/portfolio'`
     in `astro.config.mjs`.
2. In `astro.config.mjs`, set `site: 'https://<username>.github.io'`.
3. Push the code:
   ```bash
   git init
   git add .
   git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
4. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
5. Every push to `main` now builds and deploys automatically
   (`.github/workflows/deploy.yml`).

### About the domain

- `https://<username>.github.io` is **free, permanent, HTTPS**, and needs no
  renewal. That is the domain "from GitHub itself".
- GitHub does **not** give away custom domains (like `yourname.com`).
- The **GitHub Student Developer Pack** does include a free **`.me` domain from
  Namecheap for one year**, plus a free `.tech` for one year. After year one
  they renew at normal price (~$10–13/yr). Claim it at
  https://education.github.com/pack — you need to verify student status.
- A custom domain on GitHub Pages is free to *attach*; you only pay the
  registrar.

If you want the free `.me`: claim it, add it under **Settings → Pages → Custom
domain**, and add a `CNAME` file in `public/` containing just your domain.

## Other free hosts

- **Cloudflare Pages** — `npm run build`, then upload `dist` by drag and drop.
  Unlimited bandwidth, free `*.pages.dev`.
- **Netlify Drop** — drag `dist` onto app.netlify.com/drop.

All three are static hosting, so moving between them is a 10-minute job.
