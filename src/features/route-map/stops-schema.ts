import { z } from 'astro/zod';
import { SCENES } from '@/lib/scenes.mjs';

const relationType = z.enum(['departure', 'education', 'community', 'industry']);
const themeType = z.enum([SCENES[0], SCENES[1], SCENES[2], SCENES[3]]);

export const stopFrontmatterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  expedition: z.string().default('prometheus-2026'),
  order: z.number().int().nonnegative(),
  visited: z.boolean(),
  isOrigin: z.boolean().optional(),
  anchor: z.boolean().optional(),
  routeOnly: z.boolean().optional(),
  revisitOf: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),

  label: z.string(),
  label_en: z.string().optional(),
  province: z.string().optional(),

  lng: z.number().gte(-180).lte(180),
  lat: z.number().gte(-90).lte(90),
  altitude: z.string(),
  /** 该站所在路段途经的最高点（如垭口），仅用于统计「最高海拔」 */
  highPoint: z.string().optional(),

  relationType: relationType.optional(),
  /** Leftover on old stop files; UI derives scenes from journals. */
  themes: z.array(themeType).optional().default([]),

  event: z
    .object({
      date: z.string(),
      link: z.url().optional(),
    })
    .optional(),

  people: z.array(z.string().regex(/^[a-z0-9-]+$/)).optional(),
});

export type StopFrontmatter = z.infer<typeof stopFrontmatterSchema>;
export type StopRelationType = z.infer<typeof relationType>;
export type StopThemeType = z.infer<typeof themeType>;
