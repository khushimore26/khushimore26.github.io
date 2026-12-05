# Backups

`index--my-story-2026-12-06.astro` is the full "My Story" page as it existed
before the Practice-page rewrite. To restore it:

    Copy-Item backups/index--my-story-2026-12-06.astro src/pages/index.astro

The supporting CSS for the old page (`.hero`, `.chapter__label`, `.offset-*`,
`.stack`, `.marquee`, `.projects`) is still in `src/styles/global.css`, so the
restored file will build as-is.
