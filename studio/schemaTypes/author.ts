import { defineField, defineType } from 'sanity';

export const author = defineType({
  name: 'author',
  title: 'Autor',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nome', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'name' }, validation: (r) => r.required() }),
    defineField({ name: 'bio', title: 'Biografia', type: 'text', rows: 3 }),
    defineField({ name: 'avatar', title: 'Foto', type: 'image', options: { hotspot: true } }),
  ],
  preview: { select: { title: 'name', media: 'avatar' } },
});
