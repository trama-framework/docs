import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

// The texts of the parts of the site that are written here and not by Starlight.
// Each one is in src/content/i18n/en.json and in src/content/i18n/pt-BR.json.
const words = z.object({
  'trama.website': z.string(),
  'trama.websiteAddress': z.string(),
  'trama.websiteLabel': z.string(),
  'trama.source': z.string(),
  'trama.startHere': z.string(),
});

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema({ extend: words }) }),
};
