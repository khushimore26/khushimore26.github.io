import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    year: z.string(),
    discipline: z.string(),
    client: z.string().default('Self-initiated'),
    role: z.string().default('Design & direction'),
    order: z.number(),
    cover: z.string(),
    summary: z.string(),
    showInPortfolio: z.boolean().default(true),
    accent: z.string().default('#B4341E'),
  }),
});

export const collections = { projects };
