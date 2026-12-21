import sanitizeHtml from 'sanitize-html';

export function sanitizeRichText(dirty = '') {
  if (typeof dirty !== 'string') return '';
  return sanitizeHtml(dirty, {
    allowedTags: [
      'p', 'br', 'b', 'strong', 'i', 'em', 'u',
      'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
      'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      a: (_tagName, attribs) => ({
        tagName: 'a',
        attribs: {
          ...attribs,
          rel: 'noopener noreferrer',
          target: attribs.href?.startsWith('http') ? '_blank' : attribs.target || '_self',
        },
      }),
    },
  }).trim();
}

export function sanitizePlainText(dirty = '') {
  if (typeof dirty !== 'string') return '';
  return sanitizeHtml(dirty, { allowedTags: [], allowedAttributes: {} }).trim();
}

export function isSafeUrl(value = '') {
  if (!value) return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
