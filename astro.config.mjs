import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// ---------------------------------------------------------------------------
// DEPLOYMENT
//
// Live at: https://khushimore26.github.io
// Repo:    khushimore26/khushimore26.github.io  (user site, root URL)
//
// If you ever rename the repo, update `site` below. If you deploy to a repo
// with any OTHER name, also uncomment `base` and set it to '/that-repo-name'.
// ---------------------------------------------------------------------------

export default defineConfig({
  integrations: [mdx()],
  site: 'https://khushimore26.github.io',
  // base: '/repo-name',
  redirects: {
    '/en': '/',
    '/en/blog': '/blog',
    '/en/manifesto': '/manifesto',
    '/en/photography': '/photography',
    '/en/projects': '/projects',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  devToolbar: {
    enabled: false,
  },
});
