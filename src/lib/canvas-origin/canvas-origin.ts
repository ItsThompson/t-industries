import { base } from '$app/paths';
import { CANVAS_PATH } from '../routes';

export const ORIGIN_PARAM = 'from';
export const CANVAS_ORIGIN = 'canvas';

export function canvasHref(): string {
    return `${base}${CANVAS_PATH}`;
}

export function withCanvasOrigin(href: string): string {
    const separator = href.includes('?') ? '&' : '?';
    return `${href}${separator}${ORIGIN_PARAM}=${CANVAS_ORIGIN}`;
}
