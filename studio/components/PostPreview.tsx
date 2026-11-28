import { PortableText, type PortableTextComponents } from '@portabletext/react';
import imageUrlBuilder from '@sanity/image-url';
import type { CSSProperties } from 'react';
import { useClient } from 'sanity';
import type { UserViewComponent } from 'sanity/structure';

/**
 * Aba "Prévia" do Studio: mostra o RASCUNHO atual com a formatação aproximada do blog,
 * antes de publicar. Não depende do site nem de token (usa a sessão do Studio).
 */
const page: CSSProperties = { maxWidth: '44rem', margin: '0 auto', padding: '1.5rem 1rem 4rem', fontFamily: 'Georgia, serif', lineHeight: 1.7, fontSize: '1.1rem' };
const sans: CSSProperties = { fontFamily: 'system-ui, sans-serif' };
const muted: CSSProperties = { opacity: 0.7, ...sans };

export const PostPreview: UserViewComponent = ({ document }) => {
  const client = useClient({ apiVersion: '2025-01-01' });
  const builder = imageUrlBuilder(client);
  const post = document.displayed as {
    title?: string;
    subtitle?: string;
    summary?: string;
    publishedAt?: string;
    coverImage?: { alt?: string; asset?: { _ref: string } };
    content?: never[];
  };

  const components: PortableTextComponents = {
    block: {
      h2: ({ children }) => <h2 style={sans}>{children}</h2>,
      h3: ({ children }) => <h3 style={sans}>{children}</h3>,
      h4: ({ children }) => <h4 style={sans}>{children}</h4>,
      blockquote: ({ children }) => (
        <blockquote style={{ borderLeft: '4px solid #b4441f', margin: '1.5rem 0', paddingLeft: '1rem', fontStyle: 'italic', opacity: 0.85 }}>{children}</blockquote>
      ),
    },
    types: {
      image: ({ value }) =>
        value?.asset ? (
          <figure style={{ margin: '1.5rem 0' }}>
            <img src={builder.image(value).width(1200).url()} alt={value.alt ?? ''} style={{ width: '100%', borderRadius: 8 }} />
            {value.caption && <figcaption style={{ ...muted, textAlign: 'center', fontSize: '0.85rem' }}>{value.caption}</figcaption>}
            {!value.alt && <p style={{ color: '#b00020', ...sans }}>⚠ Falta o texto alternativo.</p>}
          </figure>
        ) : null,
      code: ({ value }) => (
        <pre style={{ background: 'rgba(127,127,127,.15)', padding: '1rem', borderRadius: 8, overflowX: 'auto', fontSize: '0.85rem' }}>
          <code>{value?.code}</code>
        </pre>
      ),
      video: ({ value }) => (
        <p style={muted}>▶ Vídeo: {value?.title || value?.url}</p>
      ),
      divider: () => <hr />,
    },
    marks: {
      link: ({ value, children }) => <a href={value?.href} style={{ color: '#b4441f' }}>{children}</a>,
      underline: ({ children }) => <u>{children}</u>,
      'strike-through': ({ children }) => <s>{children}</s>,
    },
  };

  const future = post.publishedAt && Date.parse(post.publishedAt) > Date.now();

  return (
    <article style={page}>
      <p style={muted}>
        Prévia do rascunho{future ? ` · agendado para ${new Date(post.publishedAt!).toLocaleString('pt-BR')}` : ''}. A aparência final no site pode variar levemente.
      </p>
      <h1 style={{ ...sans, fontSize: '2.2rem', lineHeight: 1.2 }}>{post.title || 'Sem título'}</h1>
      {post.subtitle && <p style={{ ...muted, fontSize: '1.2rem' }}>{post.subtitle}</p>}
      {post.summary && <p style={muted}>{post.summary}</p>}
      {post.coverImage?.asset && (
        <figure style={{ margin: '1.5rem 0' }}>
          <img src={builder.image(post.coverImage).width(1200).url()} alt={post.coverImage.alt ?? ''} style={{ width: '100%', borderRadius: 8 }} />
          {!post.coverImage.alt && <p style={{ color: '#b00020', ...sans }}>⚠ Falta o texto alternativo da capa.</p>}
        </figure>
      )}
      <PortableText value={post.content ?? []} components={components} />
    </article>
  );
};
