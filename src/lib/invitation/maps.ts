/** URL del mapa incrustado de Google: usa la liga si ya es de embed, si no la arma con nombre y dirección. */
export function mapsEmbedUrl(
  mapsUrl: string | null,
  address: string | null,
  name: string | null
): string {
  if (mapsUrl && (mapsUrl.includes('google.com/maps/embed') || mapsUrl.includes('output=embed'))) {
    return mapsUrl;
  }
  if (mapsUrl && mapsUrl.includes('?q=')) {
    try {
      const urlObj = new URL(mapsUrl);
      const q = urlObj.searchParams.get('q');
      if (q) return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    } catch {
      // Ignore malformed map urls and fallback to the address query below.
    }
  }
  const query = [name, address].filter(Boolean).join(', ');
  if (!query) return '';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}
