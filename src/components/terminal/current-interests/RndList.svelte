<script lang="ts">
    import Loading from './Loading.svelte';
    import { createCurrentInterests } from '$lib/current-interests';

    const interests = createCurrentInterests();
</script>

{#if $interests.kind === 'loading'}
    <div role="status" class="text-center py-4">
        <Loading />
    </div>
{:else if $interests.kind === 'error'}
    <div class="text-sm font-mono text-secondary-200">
        <span role="status">R&D data unavailable.</span>
        <button type="button" on:click={interests.retry} class="ml-1 border-b border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Retry</button>
    </div>
{:else if $interests.items.length > 0}
    <ul class="space-y-1">
        {#each $interests.items as item}
            <li class="text-sm font-mono text-secondary-100">
                <span class="text-primary mr-2">▸</span>{item}
            </li>
        {/each}
    </ul>
{/if}
