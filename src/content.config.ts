import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { personFrontmatterSchema } from './features/route-map/people-schema';
import { stopFrontmatterSchema } from './features/route-map/stops-schema';

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    date: z.string(),
    description: z.string(),
    description_en: z.string().optional(),
    image: z.string(),
    tags: z.array(z.string()),
    tags_en: z.array(z.string()).optional(),
    yuqueUrl: z.url().optional(),
  }),
});

const equipment = defineCollection({
  loader: file('./src/data/equipment.json'),
  schema: z.object({
    id: z.string(),
    icon: z.string(),
    title: z.string(),
    title_en: z.string().optional(),
    items: z.array(
      z.object({
        name: z.string(),
        name_en: z.string().optional(),
        spec: z.string(),
        spec_en: z.string().optional(),
      }),
    ),
  }),
});

const team = defineCollection({
  loader: file('./src/data/team.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    name_en: z.string().optional(),
    role: z.string(),
    role_en: z.string().optional(),
    // 没有照片的成员省略 image，时间线用姓名首字头像
    image: z.string().optional(),
    // 脸在原图里的位置（0–1）：x/y 是中心，h 是裁切高度；头像墙和大图按它取景
    focus: z.object({ x: z.number(), y: z.number(), h: z.number() }).optional(),
    bio: z.string().optional(),
    bio_en: z.string().optional(),
    // 这个人在路上做了什么，依据必须是一篇日记（contributionSource = 语雀 slug）
    contribution: z.string().optional(),
    contribution_en: z.string().optional(),
    contributionSource: z.string().optional(),
  }),
});

const faq = defineCollection({
  loader: file('./src/data/faq.json'),
  schema: z.object({
    id: z.string(),
    label: z.string(),
    label_en: z.string().optional(),
    items: z.array(
      z.object({
        question: z.string(),
        question_en: z.string().optional(),
        answer: z.string(),
        answer_en: z.string().optional(),
      }),
    ),
  }),
});

const partners = defineCollection({
  loader: file('./src/data/partners.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().optional(),
    description_en: z.string().optional(),
    tier: z.enum(['host', 'co-organizer', 'partner']).optional(),
    link: z.string().optional(),
  }),
});

const heroes = defineCollection({
  loader: file('./src/data/heroes.json'),
  schema: z.object({
    id: z.string(),
    image: z.string(),
    alt: z.string().optional(),
    alt_en: z.string().optional(),
  }),
});

const stops = defineCollection({
  loader: glob({
    base: './src/content/stops',
    pattern: ['**/*.md', '!**/_*.md', '!**/*.en.md'],
  }),
  schema: stopFrontmatterSchema,
});

const peopleMet = defineCollection({
  loader: glob({
    base: './src/content/people/met',
    pattern: ['*.md', '!_*.md', '!*.en.md'],
  }),
  schema: personFrontmatterSchema,
});

export const collections = {
  notes,
  equipment,
  team,
  faq,
  partners,
  heroes,
  stops,
  'people-met': peopleMet,
};
