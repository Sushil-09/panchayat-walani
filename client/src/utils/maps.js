const GOOGLE_EMBED_RE = /^https:\/\/(?:www\.)?google\.com\/maps\/embed(?:\?|\/)/i;
const HTTPS_URL_RE = /^https:\/\//i;

export function isValidMapEmbedUrl(url = '') {
  return GOOGLE_EMBED_RE.test(String(url).trim());
}

/**
 * Separates a true Google Maps embed URL (iframe-safe) from a normal place link.
 * If an older site record stored a normal /maps/place/... URL in mapEmbedUrl,
 * we avoid rendering a blocked iframe and reuse it as the "Open in Google Maps" fallback.
 */
export function resolveMapUrls(contact = {}) {
  const rawEmbed = String(contact?.mapEmbedUrl || '').trim();
  const rawOpen = String(contact?.mapUrl || '').trim();

  const embedUrl = isValidMapEmbedUrl(rawEmbed) ? rawEmbed : '';
  const openUrl = HTTPS_URL_RE.test(rawOpen)
    ? rawOpen
    : !embedUrl && HTTPS_URL_RE.test(rawEmbed)
    ? rawEmbed
    : '';

  return { embedUrl, openUrl };
}
