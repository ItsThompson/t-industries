import {
    ARROW_EDGE_MARGIN_PX,
    FADE_OUT_MS,
    FLIGHT_BASE_MS,
    FLIGHT_MAX_MS,
    FLIGHT_MIN_MS,
    FLIGHT_REFERENCE_LENGTH_PX,
    arrowHeadPath,
    buildArrowPath,
    endTangent,
    pathData,
    pickFamily,
} from '$lib/arrow-geometry';
import { prefersReducedMotion } from '$lib/motion-preference';
import { highlightBandColor } from '$lib/highlight-style';
import { WIDE_VIEWPORT_MIN_WIDTH_PX } from '$lib/viewport';

import { layerFrame, exitPointFor, entryTipFor } from './measurement';
import type { ActiveArrow, ArrowElements, ArrowRequest, ArrowSettings, WorkArrowController } from './types';

const HEAD_FADE_SHARE = 0.12;
const EASE_MIDPOINT = 0.5;
const EASE_IN_STEEPNESS = 4;

export function createWorkArrow({ svgElement, groupElement, strokeElement, headElement }: ArrowElements): WorkArrowController {
    let active: ActiveArrow | null = null;
    let frameHandle: number | null = null;
    let dismissArmTimer: ReturnType<typeof setTimeout> | null = null;

    function tryDraw(request: ArrowRequest, { minTurnRadius, random }: ArrowSettings): boolean {
        if (window.innerWidth < WIDE_VIEWPORT_MIN_WIDTH_PX) return false;
        if (prefersReducedMotion()) return false;
        if (!svgElement) return false;

        const layer = layerFrame(svgElement);
        const built = buildArrowPath({
            from: exitPointFor(request.trigger, request.pointerInClientCoordinates, layer),
            to: entryTipFor(request.entry, layer),
            minTurnRadius,
            leftEdge: ARROW_EDGE_MARGIN_PX - layer.originX,
            rightEdge: layer.width - ARROW_EDGE_MARGIN_PX,
            family: pickFamily(random),
            seed: Math.floor(random() * 2 ** 31),
        });
        if (!built) return false;

        clearArrow();

        const colour = highlightBandColor(request.accent);
        const flightMs = Math.min(
            FLIGHT_MAX_MS,
            Math.max(FLIGHT_MIN_MS, FLIGHT_BASE_MS * (built.length / FLIGHT_REFERENCE_LENGTH_PX)),
        );

        strokeElement.setAttribute('d', pathData(built.segments));
        strokeElement.setAttribute('stroke', colour);
        strokeElement.style.strokeDasharray = String(built.length);
        strokeElement.style.strokeDashoffset = String(built.length);

        headElement.setAttribute('d', arrowHeadPath(built.segments[built.segments.length - 1].p3, endTangent(built.segments)));
        headElement.setAttribute('fill', colour);
        headElement.setAttribute('opacity', '0');

        groupElement.setAttribute('opacity', '1');

        active = {
            trigger: request.trigger,
            keyboard: request.keyboard,
            length: built.length,
            durationMs: flightMs,
            startedAt: performance.now(),
            dismissing: false,
            dismissStart: 0,
        };

        armDismissal();
        frameHandle = requestAnimationFrame(tick);
        return true;
    }

    function clearArrow(): void {
        if (dismissArmTimer !== null) {
            clearTimeout(dismissArmTimer);
            dismissArmTimer = null;
        }
        if (frameHandle !== null) {
            cancelAnimationFrame(frameHandle);
            frameHandle = null;
        }
        detachDismissal();
        active = null;

        if (groupElement) {
            groupElement.setAttribute('opacity', '0');
            strokeElement.setAttribute('d', '');
            headElement.setAttribute('d', '');
        }
    }

    function armDismissal(): void {
        dismissArmTimer = setTimeout(attachDismissal, 0);
    }

    function attachDismissal(): void {
        dismissArmTimer = null;
        document.addEventListener('click', dismiss);
        document.addEventListener('keydown', dismissFromKey);
        window.addEventListener('resize', dismiss);
    }

    function detachDismissal(): void {
        if (typeof document === 'undefined') return;
        document.removeEventListener('click', dismiss);
        document.removeEventListener('keydown', dismissFromKey);
        window.removeEventListener('resize', dismiss);
    }

    function dismissFromKey(event: KeyboardEvent): void {
        if (event.key !== 'Escape') return;
        if (active?.keyboard) active.trigger.focus();
        dismiss();
    }

    function dismiss(): void {
        if (!active || active.dismissing) return;

        active.dismissing = true;
        active.dismissStart = performance.now();
        frameHandle = requestAnimationFrame(tick);
    }

    function tick(now: number): void {
        if (!active) return;

        if (active.dismissing) {
            const gone = Math.min(1, Math.max(0, (now - active.dismissStart) / FADE_OUT_MS));
            groupElement.setAttribute('opacity', String(1 - gone));
            if (gone >= 1) {
                clearArrow();
                return;
            }
            frameHandle = requestAnimationFrame(tick);
            return;
        }

        const progress = Math.min(1, Math.max(0, (now - active.startedAt) / active.durationMs));
        strokeElement.style.strokeDashoffset = String(active.length * (1 - easeInOutCubic(progress)));
        headElement.setAttribute(
            'opacity',
            String(
                Math.min(
                    1,
                    Math.max(0, (progress - (1 - HEAD_FADE_SHARE)) / HEAD_FADE_SHARE),
                ),
            ),
        );

        if (progress < 1) frameHandle = requestAnimationFrame(tick);
    }

    function easeInOutCubic(time: number): number {
        return time < EASE_MIDPOINT
            ? EASE_IN_STEEPNESS * time ** 3
            : 1 - EASE_IN_STEEPNESS * (1 - time) ** 3;
    }

    return { tryDraw, clearArrow };
}
