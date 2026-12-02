<script lang="ts">
    import { createCurrentInterests } from '$lib/current-interests';

    const interests = createCurrentInterests();
</script>

{#if $interests.kind !== 'success' || $interests.items.length > 0}
    <div class="current-interests">
        {#if $interests.kind === 'loading'}
            <p role="status" class="status-copy">Loading current interests…</p>
        {:else if $interests.kind === 'error'}
            <div class="status-copy">
                <p role="status" class="inline">Current interests unavailable.</p>
                <button type="button" on:click={interests.retry} class="ml-1 border-b border-primary focus-ring-strong">Retry</button>
            </div>
        {:else}
            <p class="body-copy">My current interests include:</p>
            <ul class="mt-2 list-disc space-y-1 pl-6 body-copy marker:text-primary">
                {#each $interests.items as item}
                    <li class="pl-1">{item}</li>
                {/each}
            </ul>
        {/if}
    </div>
{/if}
