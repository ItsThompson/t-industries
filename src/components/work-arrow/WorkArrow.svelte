<script lang="ts">
    import { onDestroy } from 'svelte';
    import { DEFAULT_MIN_TURN_RADIUS } from '$lib/arrow-geometry';
    import { createWorkArrow } from './controller';
    import type { ArrowRequest, WorkArrowController } from './types';

    const STROKE_WIDTH_PX = 2.25;

    export let minTurnRadius = DEFAULT_MIN_TURN_RADIUS;
    export let random: () => number = Math.random;

    let svgElement: SVGSVGElement;
    let groupElement: SVGGElement;
    let strokeElement: SVGPathElement;
    let headElement: SVGPathElement;
    let controller: WorkArrowController | null = null;

    export function tryDraw(request: ArrowRequest): boolean {
        if (!svgElement) return false;
        controller ??= createWorkArrow({ svgElement, groupElement, strokeElement, headElement });
        return controller.tryDraw(request, { minTurnRadius, random });
    }

    onDestroy(() => controller?.clearArrow());
</script>

<svg
    bind:this={svgElement}
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
>
    <g bind:this={groupElement} opacity="0">
        <path
            bind:this={strokeElement}
            fill="none"
            stroke-width={STROKE_WIDTH_PX}
            stroke-linecap="round"
            stroke-linejoin="round"
        />
        <path bind:this={headElement} opacity="0" stroke="none" />
    </g>
</svg>
