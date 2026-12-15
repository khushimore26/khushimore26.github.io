import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projectSchema = z.object({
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
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: projectSchema,
});

const projectsHi = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects-hi' }),
  schema: projectSchema,
});

export const collections = { projects, projectsHi };
