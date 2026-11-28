import { PostQuery, PostSort } from '../post.repository';

/** Artigo visível: publicado e com data de publicação já atingida (agendamento). */
export const PUBLISHED = `_type == "post" && defined(slug.current) && publishedAt <= now()`;

const IMAGE = `{ alt, caption, "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`;

const REFERENCES = `
  "id": _id, title, "slug": slug.current, subtitle, summary, featured,
  "coverImage": coverImage${IMAGE},
  "author": author->{ "id": _id, name, "slug": slug.current, "bio": coalesce(bio, "") },
  "category": category->{ "id": _id, name, "slug": slug.current, "description": coalesce(description, "") },
  "tags": coalesce(tags[]->{ "id": _id, name, "slug": slug.current }, []),
  "createdAt": _createdAt, publishedAt, "updatedAt": _updatedAt,
  metaTitle, metaDescription, canonicalUrl,
  "textLength": length(pt::text(content))`;

/** Listagens: sem o corpo do artigo (mais leve). */
export const POST_CARD = `{ ${REFERENCES} }`;

/** Página do artigo: com corpo (imagens com URL e dimensões) e galeria. */
export const POST_FULL = `{ ${REFERENCES},
  "content": content[]{ ..., _type == "image" => { alt, caption, "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height } },
  "gallery": gallery[]${IMAGE}
}`;

const ORDER: Readonly<Record<PostSort, string>> = {
  recent: 'publishedAt desc',
  oldest: 'publishedAt asc',
  // Sem contador de visualizações no CMS (Etapa 7): cai para "mais recentes".
  popular: 'publishedAt desc',
};

const FILTER =
  `${PUBLISHED}` +
  ` && (!defined($category) || category->slug.current == $category)` +
  ` && (!defined($tag) || $tag in tags[]->slug.current)` +
  ` && (!defined($search) || [title, summary, pt::text(content)] match $search)`;

export function listQuery(query: PostQuery, pageSize: number) {
  const page = Math.max(1, query.page ?? 1);
  const from = (page - 1) * pageSize;
  const terms = (query.search ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => `${term.replace(/[*"\\]/g, '')}*`);

  return {
    groq: `{
      "items": *[${FILTER}] | order(${ORDER[query.sort ?? 'recent']}) [$from...$to] ${POST_CARD},
      "total": count(*[${FILTER}])
    }`,
    params: {
      category: query.category ?? null,
      tag: query.tag ?? null,
      search: terms.length ? terms : null,
      from,
      to: from + pageSize,
    },
  };
}

export const BY_SLUG = `*[${PUBLISHED} && slug.current == $slug][0] ${POST_FULL}`;
export const FEATURED = `coalesce(
  *[${PUBLISHED} && featured == true] | order(publishedAt desc) [0] ${POST_CARD},
  *[${PUBLISHED}] | order(publishedAt desc) [0] ${POST_CARD}
)`;
export const RECENT_CANDIDATES = `*[${PUBLISHED} && _id != $id && (category._ref == $category || count(tags[@._ref in $tags]) > 0)] | order(publishedAt desc) [0...20] ${POST_CARD}`;
export const ADJACENT = `{
  "previous": *[${PUBLISHED} && publishedAt < $date] | order(publishedAt desc) [0] ${POST_CARD},
  "next": *[${PUBLISHED} && publishedAt > $date] | order(publishedAt asc) [0] ${POST_CARD}
}`;
export const CATEGORIES = `*[_type == "category" && defined(slug.current)] | order(name asc) {
  "id": _id, name, "slug": slug.current, "description": coalesce(description, ""),
  "postCount": count(*[${PUBLISHED} && references(^._id)])
}`;
export const TAGS = `*[_type == "tag" && defined(slug.current)] | order(name asc) {
  "id": _id, name, "slug": slug.current,
  "postCount": count(*[${PUBLISHED} && references(^._id)])
}`;
export const SLUGS = `*[${PUBLISHED}].slug.current`;
export const LATEST = `*[${PUBLISHED}] | order(publishedAt desc) [0...$limit] ${POST_CARD}`;
