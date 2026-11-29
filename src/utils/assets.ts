/**
 * Resolves a public asset path safely against Vite's configured `BASE_URL`
 * so assets work both in local dev (`/`) and GitHub Pages (`/fast-food-frenzy/`).
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${clean}`;
}
