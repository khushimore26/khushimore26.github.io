import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogLang = 'en' | 'hi';
export type BlogPost = CollectionEntry<'blog'> | CollectionEntry<'blogHi'>;

/**
 * Vite resolves these globs at build time. Checking them first keeps an empty
 * blog quiet (Astro's getCollection warns when a collection has no entries).
 */
const sources = {
  en: import.meta.glob('/src/content/blog/**/*.{md,mdx}'),
  hi: import.meta.glob('/src/content/blog-hi/**/*.{md,mdx}'),
};

/** Published posts, newest first. Drafts are only visible in `npm run dev`. */
export async function getBlogPosts(lang: BlogLang): Promise<BlogPost[]> {
  if (Object.keys(sources[lang]).length === 0) return [];

  const entries: BlogPost[] =
    lang === 'hi'
      ? await getCollection('blogHi')
      : await getCollection('blog');

  return entries
    .filter((post) => !post.data.draft || import.meta.env.DEV)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The other-language version of a post, matched by translation key or slug. */
export function findTranslation(post: BlogPost, others: BlogPost[]) {
  const key = post.data.translationKey?.trim() || post.id;
  return others.find(
    (entry) => (entry.data.translationKey?.trim() || entry.id) === key,
  );
}
