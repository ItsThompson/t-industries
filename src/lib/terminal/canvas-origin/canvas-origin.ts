import { replaceState } from '$app/navigation';
import { get } from 'svelte/store';
import { page } from '$app/stores';
import { CANVAS_ORIGIN, ORIGIN_PARAM } from '../../canvas-origin';

export function isFromCanvas(url: URL): boolean {
    if (typeof window === 'undefined') return false;
    return url.searchParams.get(ORIGIN_PARAM) === CANVAS_ORIGIN;
}

export function clearCanvasOrigin(): void {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has(ORIGIN_PARAM)) return;
    url.searchParams.delete(ORIGIN_PARAM);
    replaceState(url, get(page).state);
}
