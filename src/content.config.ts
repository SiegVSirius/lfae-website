/**
 * Content collections (YAML files in src/content/; later: a Sanity loader).
 * The schemas live in src/lib/contentSchema.ts (framework-free, shared with the Angular content
 * build — DECISIONS §21); here they only get Astro's `image()` and `reference()`.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  churchSchema,
  eventSchema,
  givingSchema,
  pageSchema,
  programSchema,
  resourceSchema,
} from './lib/contentSchema';

/**
 * Entry ID = file name without extension (stable, language-neutral). `generateId` is required:
 * by default the glob loader would use our localized `slug` field as the ID.
 */
const yamlFiles = (dir: string) =>
  glob({
    pattern: '**/*.{yaml,yml}',
    base: `./src/content/${dir}`,
    generateId: ({ entry }) => entry.replace(/\.ya?ml$/, ''),
  });

const churchRef = () => reference('churches');

const events = defineCollection({
  loader: yamlFiles('events'),
  schema: ({ image }) => eventSchema({ image, churchRef }),
});

const churches = defineCollection({
  loader: yamlFiles('churches'),
  schema: ({ image }) => churchSchema({ image, churchRef }),
});

const programs = defineCollection({
  loader: yamlFiles('programs'),
  schema: ({ image }) => programSchema({ image, churchRef }),
});

const resources = defineCollection({ loader: yamlFiles('resources'), schema: resourceSchema });

/** Ways to give (Give page). Payment details must be checked by the treasurer (REVIEW.md). */
const giving = defineCollection({ loader: yamlFiles('giving'), schema: givingSchema });

/** Editable text pages. The entry ID is the route key it fills (e.g. `about`, `privacy`). */
const pages = defineCollection({ loader: yamlFiles('pages'), schema: pageSchema });

export const collections = { events, churches, programs, resources, giving, pages };
