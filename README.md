# Portfolio

**Live:** https://khushimore26.github.io
**Repo:** https://github.com/khushimore26/khushimore26.github.io

A long-scroll practice site. Static output — no backend, no database, no paid
services, no renewal.

Built with [Astro](https://astro.build), GSAP and Lenis.

---

## Updating the live site

Everything below is automatic once a change is pushed.

### Easiest: double-click `deploy.bat`

Type a short description when it asks. That's the whole process. The live site
updates about a minute later.

### Or from the GitHub website

Open the repo on github.com, click any file, press the pencil, edit, then
**Commit changes**. The site rebuilds itself.

### Or with git

```powershell
cd "C:\Users\HP\Documents\Default Project\portfolio"
git add -A
git commit -m "what I changed"
git push
```

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site
and publishes it. Nothing is ever uploaded by hand.

---

## Run it locally

```bash
npm install      # once
npm run dev      # http://localhost:4321
npm run build    # static files -> dist/
npm run preview  # preview the production build
```

---

## What's where

```
src/
  pages/index.astro               <- Practice page, English (the site default at /)
  pages/hi/index.astro            <- the same page in Hindi (/hi/)
  pages/projects/index.astro      <- English project grid
  pages/projects/[...slug].astro  <- English project detail
  pages/hi/projects/...           <- Hindi project grid and detail
  pages/photography/index.astro   <- English photography page
  pages/blog/index.astro          <- English blog list
  pages/blog/[...slug].astro      <- English blog post
  pages/manifesto.astro           <- English manifesto (live, unlinked)
  pages/hi/*                      <- the Hindi counterparts of the above
  components/Nav.astro            <- fixed nav (inverts against the background)
  components/Media.astro          <- blue duotone image frame
  components/BlogList.astro       <- blog post list used by both languages
  lib/blog.ts                     <- blog queries, draft filter and translation matching
  content/projects/*.md           <- one English file per project
  content/projects-hi/*.md        <- one Hindi file per project, same ids/orders
  content/blog/*.md               <- English blog posts
  content/blog-hi/*.md            <- Hindi blog posts
  styles/global.css               <- colours, type, layout
  scripts/site.ts                 <- smooth scroll + word reveals + parallax
  scripts/reader-copy.ts          <- book/reader UI strings for both languages
public/
  images/khushi.jpg               <- portrait, cropped from the CV
  images/01-06.svg                <- story placeholders
  images/blog/                    <- blog uploads
  covers/*.svg                    <- project placeholders
  khushi-more-cv.pdf              <- CV source (not linked)
  logo-deva.svg                   <- Devanagari monogram
  logo-latin.svg                  <- Latin monogram
  favicon.svg                     <- generated from the Devanagari mark
  fish-cursor.png                 <- grey fish cursor (hotspot on the nose)
deploy.bat                        <- double-click to publish
```

---

## Edit the text

All of it is in `src/pages/index.astro` (English) and `src/pages/hi/index.astro`
(Hindi), as plain HTML paragraphs. The page runs in this order: Hero, About,
Domains, CV, Manifesto, Purpose, Field notes, How I work, Why work with me,
Contact.

The two language files share structure, section ids and classes on purpose: the
scroll cue, reveals and mobile hand-off work from the same script. When the CV,
contact details or any paragraph changes, update both files.

Add `data-split` to a paragraph to get the word-by-word reveal.

### Content sources

| Where | What |
|---|---|
| `src/pages/index.astro` | CV columns, contact details and social links, in English |
| `src/pages/hi/index.astro` | the same content in Hindi |
| `src/pages/projects/...` | English project copy (from `content/projects`) |
| `src/pages/hi/projects/...` | Hindi project copy (from `content/projects-hi`) |
| `public/images/khushi.jpg` | portrait |
| `public/khushi-more-cv.pdf` | CV source (kept, no longer linked) |
| `public/fish-cursor.png` | grey fish cursor (32 px, angled, hotspot 2 2) |

When the CV changes, update the four CV columns in both language files.

The fish cursor is set on `html` in `global.css`. Links, buttons and form
fields keep the native cursor so clicking stays exact.

---

## Write a blog post (phone or laptop)

Posts are plain Markdown files in `src/content/blog` (English, shown at `/blog/`)
and `src/content/blog-hi` (Hindi, shown at `/hi/blog/`). The easiest way to add
one from a phone or laptop is Pages CMS, a free browser editor that commits
straight to this repository:

1. Go to [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Open the `khushimore26/khushimore26.github.io` repository (the first time,
   install the GitHub App when prompted).
3. Choose **Blog (English)** or **Blog (Hindi)** and select **New entry**.
4. Fill in the title, date, optional description and cover, then write the post.
5. Save. Pages CMS commits to `main`; the GitHub Action rebuilds and publishes
   the site in about a minute.

The filename is made from the title, so “My first note” becomes
`src/content/blog/my-first-note.md` and the URL `/blog/my-first-note/`. Keep
**Draft** on while writing; drafts are excluded from the live build. Cover
images and images inserted into the post are uploaded to `public/images/blog/`
and stored as `/images/blog/...`. `.pages.yml` holds the editor setup.

English and Hindi posts are separate entries. If both languages have a version
of the same post, give both the same optional **Translation key** (for example
`first-note`); the `अ / A` switch and the `hreflang` links then point at the
other version. Without a matching key, the switch goes to that language's blog
list instead.

You can also add a post by creating a Markdown file in either folder:

```md
---
title: "My first note"
description: "A short line shown in the list."
date: 2026-12-16
cover: /images/blog/example.jpg
tags: [journal]
translationKey: first-note
draft: false
---

Write the post here in Markdown.
```

To publish without Pages CMS, edit the file on GitHub from a browser or the
GitHub mobile app and commit to `main`; the same deploy runs automatically.

---

## Brand: monogram, intro, language

- **`public/logo-deva.svg` / `logo-latin.svg`** — your two monograms, cropped from
  the assignment PDFs. They are used as CSS masks, so they take the colour of
  whatever they sit inside (black on paper, white in the inverted nav).
- **Intro** — the blue field with the mark, then it lifts away. Pure CSS
  animation, so it still clears itself if JavaScript fails. Plays once per tab;
  `sessionStorage.intro-seen` controls that.
- **`अ / A`** — top right of the nav, and the only language control. It links the
  same page in the other language (or that language's blog list for an unpaired
  post): `अ` bright on a Hindi page, `A` bright on an English page. The monogram
  follows the page, so there is no separate script switch to keep in sync.

### Two languages, one site

English is the default at `/`; Hindi lives under `/hi/`. Pages and projects
exist in both languages with the same slug — `/projects/field-notes/` and
`/hi/projects/field-notes/` — so each language has real URLs, its own `lang`
attribute and a matching `hreflang` pair in the head. Blog posts are written
per language; a pair is linked by sharing a **Translation key**, and an
unpaired post has no `hreflang` alternate and its language switch opens the
other language's blog list. The old `/en/` routes redirect to the English
pages at the root.

Practice copy is in the two `index.astro` files. Project copy is one file per
language (`content/projects` and `content/projects-hi`) with mirrored ids and
orders; the Hindi route reads `projects-hi`. Small UI strings in the page-turning
books and the carousel follow the page language in `reader-copy.ts` and `site.ts`.

Typography switches under `html[lang="hi"]` in `global.css`: Archivo still sets
Latin words and numbers, Noto Sans Devanagari sets the Hindi, tracking is turned
off, and leading opens up because Devanagari needs more room above and below the
baseline. The `lang` prop on `Base.astro` sets both `lang` and `data-script`, so
the monogram and the type change together.


On phones (620px and under) the hero hands itself over: once the word and the
line under it have had time to be read, the page glides down to About. It waits
5.2s (plus the intro on a first visit), stops if you touch or scroll first, runs
once per tab, and never runs with reduced motion turned on. Tune the wait with
`READ_MS` in `src/scripts/site.ts`.

The default script follows the page language: `Base.astro` sets `data-script` to
`latin` for English pages and `deva` for Hindi pages.

---

## Replace the portrait

1. Drop the file into `public/images/` (e.g. `khushi.jpg`).
2. In `index.astro`, point the About `<Media>` tag at it.
3. The circular crop and blue duotone are done in CSS; no extra treatment is
   needed.

Project covers: change `cover:` in each `src/content/projects/*.md` file.

Aim for 1600–2000 px wide. The blue duotone is done in CSS
(`mix-blend-mode: luminosity` over the blue background), so **any** photo turns
blue automatically. To keep a photo in full colour, add this to `global.css`:

```css
.media--colour img { mix-blend-mode: normal; filter: none; }
```

and use `<Media ... class="media--colour" />` — or remove the blend rules from
`.media img` if you want every image in colour.

---

## Deployment facts

| Thing | Value |
|---|---|
| Host | GitHub Pages (free, permanent, HTTPS) |
| Repo | `khushimore26/khushimore26.github.io` (public) |
| Source | GitHub Actions, via `.github/workflows/deploy.yml` |
| URL | https://khushimore26.github.io |
| Cost | ₹0, no renewal, no card |

The repo name `khushimore26.github.io` is what makes the site live at the
root of the domain. If you rename it to anything else, set `base: '/new-name'`
in `astro.config.mjs` and update `site`.

### Custom domain later

A `.me` domain from the GitHub Student Pack (Namecheap, 1 year free) can be
attached for free: **Settings → Pages → Custom domain**, then add a `CNAME`
file in `public/` containing just the domain. The domain itself is only free
for the first year.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `deploy.bat` says "nothing to commit" | No files changed since the last deploy. Nothing to do. |
| Actions tab shows a red X | Open the run, read the first red line. Usually a typo in a `.md` file or a broken image path. |
| Site shows old content | Wait ~60s, then hard-refresh (Ctrl+F5). |
| 404 on a subpage | Check the URL has a trailing slash: `/projects/` not `/projects`. |
