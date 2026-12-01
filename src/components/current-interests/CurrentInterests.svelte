<script lang="ts">
    import { createCurrentInterests } from '$lib/current-interests';

    const interests = createCurrentInterests();
</script>

{#if $interests.kind !== 'success' || $interests.items.length > 0}
    <div class="current-interests">
        {#if $interests.kind === 'loading'}
            <p role="status" class="canvas-status">Loading current interests…</p>
        {:else if $interests.kind === 'error'}
            <div class="canvas-status">
                <p role="status" class="inline">Current interests unavailable.</p>
                <button type="button" on:click={interests.retry} class="ml-1 border-b border-primary canvas-focus-strong">Retry</button>
            </div>
        {:else}
            <p class="canvas-prose">My current interests include:</p>
            <ul class="mt-2 list-disc space-y-1 pl-6 canvas-prose marker:text-primary">
                {#each $interests.items as item}
                    <li class="pl-1">{item}</li>
                {/each}
            </ul>
        {/if}
    </div>
{/if}
