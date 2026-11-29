import { environment } from '../../../enviroments/env';

//Builds an image src for the storefront.
//- absolute http(s) URLs (CDN images from the seed) pass through as-is
//- relative paths get the static prefix (/uploads) for local files
//- empty/undefined returns '' so templates can fall back
export function imageUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return environment.staticURL + path;
}
