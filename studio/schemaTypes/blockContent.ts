import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * Conteúdo do artigo em Portable Text (JSON estruturado, sem HTML bruto).
 * O Angular converte cada bloco em componentes (ver sanity-content.mapper.ts).
 */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Conteúdo',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Parágrafo', value: 'normal' },
        { title: 'Título (H2)', value: 'h2' },
        { title: 'Subtítulo (H3)', value: 'h3' },
        { title: 'Seção (H4)', value: 'h4' },
        { title: 'Citação', value: 'blockquote' },
      ],
      lists: [
        { title: 'Lista', value: 'bullet' },
        { title: 'Lista numerada', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Negrito', value: 'strong' },
          { title: 'Itálico', value: 'em' },
          { title: 'Sublinhado', value: 'underline' },
          { title: 'Tachado', value: 'strike-through' },
          { title: 'Código', value: 'code' },
        ],
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              defineField({
                name: 'href',
                type: 'url',
                title: 'URL',
                validation: (rule) =>
                  rule.required().uri({ scheme: ['http', 'https', 'mailto'], allowRelative: true }),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Texto alternativo',
          description: 'Descreva a imagem (acessibilidade e SEO).',
          validation: (rule) => rule.required(),
        }),
        defineField({ name: 'caption', type: 'string', title: 'Legenda' }),
      ],
    }),
    defineArrayMember({ type: 'code', title: 'Bloco de código' }),
    defineArrayMember({
      name: 'video',
      type: 'object',
      title: 'Vídeo (YouTube)',
      fields: [
        defineField({
          name: 'url',
          type: 'url',
          title: 'Link do YouTube',
          validation: (rule) => rule.required().uri({ scheme: ['https'] }),
        }),
        defineField({ name: 'title', type: 'string', title: 'Título do vídeo (acessibilidade)' }),
      ],
      preview: { select: { title: 'title', subtitle: 'url' } },
    }),
    defineArrayMember({
      name: 'divider',
      type: 'object',
      title: 'Separador',
      fields: [defineField({ name: 'style', type: 'string', hidden: true, initialValue: 'line' })],
      preview: { prepare: () => ({ title: '— Separador —' }) },
    }),
  ],
});
