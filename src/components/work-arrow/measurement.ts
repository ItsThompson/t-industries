import { ENTRY_INSET_PX, PHRASE_PADDING_PX, type Point } from '$lib/arrow-geometry';
import type { LineRect } from './types';

export function layerFrame(svgElement: SVGSVGElement): { originX: number; originY: number; width: number } {
    const rect = svgElement.getBoundingClientRect();
    return {
        originX: rect.left + window.scrollX,
        originY: rect.top + window.scrollY,
        width: rect.width,
    };
}

export function exitPointFor(
    trigger: HTMLElement,
    pointer: { x: number; y: number } | null,
    layer: { originX: number; originY: number },
): Point {
    const rects = Array.from(trigger.getClientRects()).reduce<LineRect[]>((kept, rect) => {
        if (rect.width > 0 || rect.height > 0) {
            kept.push({
                left: rect.left + window.scrollX,
                top: rect.top + window.scrollY,
                width: rect.width,
                height: rect.height,
            });
        }
        return kept;
    }, []);

    const chosen = rects.length === 0 ? unionRectFor(trigger) : pickLineRect(rects, pointer);

    return {
        x: chosen.left + PHRASE_PADDING_PX - layer.originX,
        y: chosen.top + chosen.height / 2 - layer.originY,
    };
}

function pickLineRect(
    rects: LineRect[],
    pointer: { x: number; y: number } | null,
): LineRect {
    if (!pointer) return rects[0];

    const at = { x: pointer.x + window.scrollX, y: pointer.y + window.scrollY };
    const under = rects.find(
        (rect) =>
            at.x >= rect.left &&
            at.x <= rect.left + rect.width &&
            at.y >= rect.top &&
            at.y <= rect.top + rect.height,
    );
    if (under) return under;

    return rects.reduce((nearest, rect) =>
        squaredDistance(rect, at) < squaredDistance(nearest, at) ? rect : nearest,
    );
}

function squaredDistance(rect: LineRect, at: { x: number; y: number }): number {
    const x = at.x - (rect.left + rect.width / 2);
    const y = at.y - (rect.top + rect.height / 2);
    return x * x + y * y;
}

function unionRectFor(trigger: HTMLElement): LineRect {
    const rect = trigger.getBoundingClientRect();
    return {
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY,
        width: rect.width,
        height: rect.height,
    };
}

export function entryTipFor(
    entry: HTMLElement,
    layer: { originX: number; originY: number },
): Point {
    const rect = entry.getBoundingClientRect();
    return {
        x: rect.left + window.scrollX - ENTRY_INSET_PX - layer.originX,
        y: rect.top + window.scrollY + rect.height / 2 - layer.originY,
    };
}
