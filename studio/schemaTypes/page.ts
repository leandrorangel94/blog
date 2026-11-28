import { defineField, defineType } from 'sanity';

/**
 * Página institucional (Sobre, Contato, Privacidade...). O site usa três endereços fixos:
 * /sobre, /contato e /privacidade, então o slug deve ser exatamente `sobre`, `contato` ou `privacidade`.
 */
export const page = defineType({
  name: 'page',
  title: 'Página',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required().max(120) }),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      description: 'Use exatamente: sobre, contato ou privacidade (são os endereços do menu do site).',
      options: { source: 'title', maxLength: 96 },
      validation: (r) =>
        r.required().custom((slug) =>
          !slug?.current || ['sobre', 'contato', 'privacidade'].includes(slug.current)
            ? true
            : 'O site só tem as páginas sobre, contato e privacidade. Outro slug não aparecerá no site.',
        ),
    }),
    defineField({ name: 'content', title: 'Conteúdo', type: 'blockContent', validation: (r) => r.required() }),
    defineField({
      name: 'metaDescription',
      title: 'Descrição para buscadores',
      type: 'text',
      rows: 2,
      description: 'Até 160 caracteres. Vazio = usa o slogan do site.',
      validation: (r) => r.max(160),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'slug.current' } },
});
