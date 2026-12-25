export function getEnvVillageName(lang = 'mr', fallback = '') {
  const mr = (import.meta.env.VITE_SITE_NAME_MR || '').trim();
  const en = (import.meta.env.VITE_SITE_NAME_EN || '').trim();
  if (lang === 'en') {
    return en || mr || fallback || 'Gram Panchayat';
  }
  return mr || en || fallback || 'ग्रामपंचायत';
}
