import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env['SANITY_STUDIO_PROJECT_ID'] ?? '',
    dataset: process.env['SANITY_STUDIO_DATASET'] ?? 'production',
  },
  // Identificador do Studio publicado em leandro-blog.sanity.studio (não é segredo).
  deployment: {
    appId: 'ockkdar75azrr7l5xknex4vf',
  },
});
