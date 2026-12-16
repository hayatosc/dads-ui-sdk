import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      componentId: z.string().optional(),
      group: z.enum(['display', 'forms', 'interaction']).optional(),
      guideUrl: z.string().optional(),
    }),
  },
});

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-light-high-contrast',
      },
      // Matches codeTheme in vite.config.ts: the theme's comment grey misses AA on solid-gray-50.
      colorReplacements: { '#66707b': '#57606a' },
    },
  },
});
