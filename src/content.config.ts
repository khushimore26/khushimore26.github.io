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

const blogSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  date: z.coerce.date(),
  cover: z.string().optional(),
  tags: z.array(z.string()).default([]),
  translationKey: z.string().optional(),
  draft: z.boolean().default(false),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: projectSchema,
});

const projectsHi = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects-hi' }),
  schema: projectSchema,
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: blogSchema,
});

const blogHi = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog-hi' }),
  schema: blogSchema,
});

export const collections = { projects, projectsHi, blog, blogHi };
