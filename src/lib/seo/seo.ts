/** Origin the site is publicly served from. `CNAME` maps thompsontong.com here. */
export const SITE_ORIGIN = "https://thompsontong.com";

export function canonicalUrl(path: string): string {
  return `${SITE_ORIGIN}${path}`;
}

const ROUTES_ROOT = "/src/routes";

export function routePathFromFile(filePath: string): string {
  return filePath.replace(ROUTES_ROOT, "").replace(/\/?\+page\.svelte$/, "") || "/";
}
