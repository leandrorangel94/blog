export interface ShareLink {
  readonly id: 'x' | 'linkedin' | 'facebook' | 'whatsapp';
  readonly label: string;
  readonly href: string;
}

/**
 * Links de compartilhamento por URL (sem scripts de terceiros, sem rastreamento embutido no blog).
 * O título e a URL são codificados para evitar injeção de parâmetros.
 */
export function buildShareLinks(url: string, title: string): readonly ShareLink[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { id: 'x', label: 'X (Twitter)', href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
  ];
}
