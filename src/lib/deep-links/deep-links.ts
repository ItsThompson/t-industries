import { base } from "$app/paths";

export const HIGHLIGHT_PARAM = "highlight";

export function highlightHref(path: string, targetId: string): string {
  return `${base}${path}?${HIGHLIGHT_PARAM}=${encodeURIComponent(targetId)}`;
}

export function readHighlightTarget(url: URL): string | null {
  if (typeof window === "undefined") return null;

  const target = url.searchParams.get(HIGHLIGHT_PARAM)?.trim();
  return target ? target : null;
}
