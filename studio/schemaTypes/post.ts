import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Artigo',
  type: 'document',
  groups: [
    { name: 'content', title: 'Conteúdo', default: true },
    { name: 'taxonomy', title: 'Organização' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', group: 'content', validation: (r) => r.required().max(120) }),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'subtitle', title: 'Subtítulo', type: 'string', group: 'content' }),
    defineField({
      name: 'summary',
      title: 'Resumo',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Aparece nos cards e na busca.',
      validation: (r) => r.required().max(300),
    }),
    defineField({
      name: 'coverImage',
      title: 'Imagem de capa',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          validation: (r) => r.required(),
        }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({ name: 'content', title: 'Conteúdo', type: 'blockContent', group: 'content', validation: (r) => r.required() }),
    defineField({
      name: 'gallery',
      title: 'Galeria de imagens',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            { name: 'alt', type: 'string', title: 'Texto alternativo', validation: (r) => r.required() },
            { name: 'caption', type: 'string', title: 'Legenda' },
          ],
        },
      ],
    }),
    defineField({ name: 'author', title: 'Autor', type: 'reference', to: [{ type: 'author' }], group: 'taxonomy', validation: (r) => r.required() }),
    defineField({ name: 'category', title: 'Categoria', type: 'reference', to: [{ type: 'category' }], group: 'taxonomy', validation: (r) => r.required() }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'taxonomy',
      of: [{ type: 'reference', to: [{ type: 'tag' }] }],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data de publicação',
      type: 'datetime',
      group: 'taxonomy',
      description:
        'Define quando o artigo aparece no site. Data futura = publicação agendada (o artigo só fica visível a partir dela).',
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Artigo em destaque',
      type: 'boolean',
      group: 'taxonomy',
      initialValue: false,
    }),
    defineField({ name: 'metaTitle', title: 'Meta title', type: 'string', group: 'seo', description: 'Até 60 caracteres. Vazio = usa o título.', validation: (r) => r.max(60) }),
    defineField({ name: 'metaDescription', title: 'Meta description', type: 'text', rows: 2, group: 'seo', description: 'Até 160 caracteres. Vazio = usa o resumo.', validation: (r) => r.max(160) }),
    defineField({ name: 'canonicalUrl', title: 'URL canônica', type: 'url', group: 'seo', description: 'Só preencha se o artigo foi publicado originalmente em outro lugar.' }),
  ],
  orderings: [
    { title: 'Mais recentes', name: 'publishedAtDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', subtitle: 'category.name', media: 'coverImage' },
  },
});
