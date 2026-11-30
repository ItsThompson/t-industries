<script lang="ts">
    import { createCurrentInterests } from '$lib/current-interests';
    import { CANVAS_PROSE_CLASSES } from '$lib/canvas-style';

    const interests = createCurrentInterests();
</script>

{#if $interests.kind !== 'success' || $interests.items.length > 0}
    <div class="current-interests">
        {#if $interests.kind === 'loading'}
            <p role="status" class="text-[0.9375rem] leading-normal text-canvas-muted">Loading current interests…</p>
        {:else if $interests.kind === 'error'}
            <div class="text-[0.9375rem] leading-normal text-canvas-muted">
                <p role="status" class="inline">Current interests unavailable.</p>
                <button type="button" on:click={interests.retry} class="ml-1 border-b border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas-ink">Retry</button>
            </div>
        {:else}
            <p class={CANVAS_PROSE_CLASSES}>My current interests include:</p>
            <ul class="mt-2 list-disc space-y-1 pl-6 text-[1.1875rem] font-light leading-[1.65] marker:text-primary">
                {#each $interests.items as item}
                    <li class="pl-1">{item}</li>
                {/each}
            </ul>
        {/if}
    </div>
{/if}
