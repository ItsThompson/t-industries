<script lang="ts">
    import type { NoteCard } from './types';

    export let card: NoteCard;
    export let id: string;
    export let open: boolean;
    export let left: number;
    export let top: number;

    let root: HTMLElement;

    export function measure(): DOMRect {
        return root.getBoundingClientRect();
    }
</script>

<span
    bind:this={root}
    {id}
    role="tooltip"
    class="fixed z-50 block w-64 max-w-[calc(100vw-1rem)] text-left pointer-events-none canvas-note-surface border p-3 font-outfit"
    class:visible={open}
    class:invisible={!open}
    style:left="{left}px"
    style:top="{top}px"
>
    <span class="block mb-1.5 canvas-note-label">{card.label}</span>
    <!-- Rendered only while open so the image is never fetched on page load. -->
    {#if card.media && open}
        <img
            src={card.media.staticAssetPathWithDeployBase}
            alt={card.media.alt}
            width={card.media.intrinsicPixelWidth}
            height={card.media.intrinsicPixelHeight}
            decoding="async"
            class="mb-1 block w-full"
        />
    {/if}
    {#if card.note}
        <span class="block canvas-note-copy">{card.note}</span>
    {/if}
</span>
