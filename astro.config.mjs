import { defineConfig } from 'astro/config';

// ---------------------------------------------------------------------------
// DEPLOYMENT
//
// Live at: https://khushimore26-sudo.github.io
// Repo:    khushimore26-sudo/khushimore26-sudo.github.io  (user site, root URL)
//
// If you ever rename the repo, update `site` below. If you deploy to a repo
// with any OTHER name, also uncomment `base` and set it to '/that-repo-name'.
// ---------------------------------------------------------------------------

export default defineConfig({
  site: 'https://khushimore26-sudo.github.io',
  // base: '/repo-name',
  build: {
    inlineStylesheets: 'auto',
  },
  devToolbar: {
    enabled: false,
  },
});
