<script lang="ts">
    import { lastingPhraseAppearance } from './appearance';
    import type { NoteCard, PhraseAppearance } from './types';

    export let card: NoteCard;
    export let appearance: PhraseAppearance = lastingPhraseAppearance;
    export let accent: string;
    export let id: string;
    export let activatable: boolean;
    export let open: boolean;
    export let left: number;
    export let top: number;

    let root: HTMLElement;

    $: cardAppearance = appearance.card({ accent });
    $: classes = `${cardAppearance.classes} ${open ? 'visible' : 'invisible'}`;

    export function measure(): DOMRect {
        return root.getBoundingClientRect();
    }
</script>

<span
    bind:this={root}
    {id}
    role="tooltip"
    class={classes}
    style={cardAppearance.style}
    style:left="{left}px"
    style:top="{top}px"
>
    <span class={cardAppearance.labelClasses} style={cardAppearance.labelStyle}>{card.label}</span>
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
        <span class={cardAppearance.noteClasses}>{card.note}</span>
    {/if}
    {#if card.hint}
        <span class={cardAppearance.hintClasses}>{card.hint}{#if activatable} &#8629;{/if}</span>
    {/if}
</span>
