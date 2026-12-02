<script lang="ts">
    import { base } from '$app/paths';
    import { reducedMotion } from '$lib/motion-preference';
    import { DECORATION_SPRINGS, draggableDecoration } from './drag';
    import { objectPop } from './reveal';
    import { REVEAL_DURATION_MS } from './reveal/constants';

    export let visible = false;

    const objectIds = ['skateboard', 'fidget-cube', 'rubiks-cube', 'electric-guitar', 'keyboard', 'headphones'] as const;
</script>

<div
    class="margin-objects"
    class:visible
    style:--reveal-duration={`${REVEAL_DURATION_MS}ms`}
    aria-hidden="true"
>
    <!-- Replace the container to clear cached transitions and active exits. -->
    {#key $reducedMotion}
        <div class="margin-objects-content">
            {#each visible ? objectIds : [] as objectId, index (objectId)}
                <img
                    class="decoration {objectId}"
                    use:draggableDecoration={DECORATION_SPRINGS[objectId]}
                    transition:objectPop={index}
                    src="{base}/decorations/{objectId}.svg"
                    alt=""
                    width="160"
                    height="160"
                    loading="lazy"
                    fetchpriority="low"
                    decoding="async"
                    draggable="false"
                />
            {/each}
        </div>
    {/key}
</div>

<style>
    .margin-objects {
        /* Anchor to the full page so the objects sit outside the text column. */
        position: absolute;
        inset: 0;
        pointer-events: none;
        user-select: none;
    }

    .margin-objects-content {
        display: contents;
    }

    img {
        position: absolute;
        display: block;
        width: var(--size);
        height: auto;
        aspect-ratio: 1;
        transform: rotate(var(--tilt));
    }

    .headphones { left: calc(50% + 402px); top: 20%; --size: 110px; --tilt: -12deg; }
    .skateboard { left: calc(50% - 522px); top: 28%; --size: 130px; --tilt: -5deg; }
    .fidget-cube { left: calc(50% + 395px); top: 45%; --size: 115px; --tilt: -10deg; }
    .rubiks-cube { left: calc(50% - 521px); top: 60%; --size: 116px; --tilt: 10deg; }
    .electric-guitar { left: calc(50% - 533px); top: 72%; --size: 144px; --tilt: -9deg; }
    .keyboard { left: calc(50% + 386px); top: 85%; --size: 134px; --tilt: 12deg; }

    @media (max-width: 1080px) {
        .margin-objects {
            position: static;
            display: grid;
            grid-template-rows: 0fr;
            margin-top: 0;
            transition-property: grid-template-rows, margin-top;
            transition-duration: var(--reveal-duration);
            transition-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
        }

        .margin-objects.visible {
            grid-template-rows: 1fr;
            margin-top: 30px;
        }

        .margin-objects-content {
            display: flex;
            min-height: 0;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding-inline: 12px;
        }

        img {
            position: static;
            width: calc((100% - 60px) / 6);
            max-width: 116px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .margin-objects {
            transition: none;
        }
    }
</style>
