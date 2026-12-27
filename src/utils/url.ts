/**
 * Normalize an arbitrary user-entered CMS URL so bare domains (e.g. "drive.google.com/...")
 * work as external links rather than resolving as broken relative SPA routes.
 */
export function normalizeExternalHref(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}
