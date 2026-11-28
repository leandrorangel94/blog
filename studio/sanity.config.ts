import { codeInput } from '@sanity/code-input';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { defaultDocumentNode } from './structure';

// Valores públicos (IDs), definidos em studio/.env — nunca coloque tokens aqui.
const projectId = process.env['SANITY_STUDIO_PROJECT_ID'] ?? '';
const dataset = process.env['SANITY_STUDIO_DATASET'] ?? 'production';

export default defineConfig({
  name: 'default',
  title: 'Blog',
  projectId,
  dataset,
  plugins: [structureTool({ defaultDocumentNode }), codeInput(), visionTool()],
  schema: { types: schemaTypes },
});
