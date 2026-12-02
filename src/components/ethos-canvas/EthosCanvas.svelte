<script lang="ts">
    import { onDestroy, onMount, tick } from 'svelte';
    import { afterNavigate } from '$app/navigation';
    import { page } from '$app/stores';
    import { ETHOS_ITEMS, ethosAnchorId } from '$lib/ethos';
    import { readHighlightTarget } from '$lib/deep-links';
    import { observeMotionPreference, prefersReducedMotion } from '$lib/motion-preference';
    import { consumeEthosNavigation } from './navigation-intent';
    import EthosSheet from './EthosSheet.svelte';

    let reducedMotion = true;
    let destroyed = false;
    let generation = 0;
    let frame: number | null = null;
    let animation: Animation | null = null;

    $: target = readHighlightTarget($page.url);
    $: selectedId = ETHOS_ITEMS.find(item => item.id === target)?.id ?? null;
    $: { selectedId; cancelPending(); }

    function cancelPending(): void {
        generation += 1;
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        animation?.cancel();
        animation = null;
    }

    async function reveal(targetId: string | null, focusDestination: boolean): Promise<void> {
        cancelPending();
        if (!targetId || destroyed) return;
        const currentGeneration = generation;
        // SvelteKit completes its scroll reset before this callback; tick commits the selected sheet.
        await tick();
        if (destroyed || currentGeneration !== generation) return;
        frame = requestAnimationFrame(() => {
            frame = null;
            if (destroyed || currentGeneration !== generation) return;
            const element = document.getElementById(ethosAnchorId(targetId));
            if (!element) return;
            element.scrollIntoView?.({
                block: window.innerWidth < 1100 ? 'center' : 'nearest',
                inline: 'nearest',
                behavior: reducedMotion ? 'auto' : 'smooth'
            });
            if (focusDestination) element.focus({ preventScroll: true });
            if (reducedMotion || typeof element.animate !== 'function') return;
            animation = element.animate([
                { translate: '0 0' },
                { translate: '0 -9px', offset: 0.4 },
                { translate: '0 0' }
            ], { duration: 520, easing: 'cubic-bezier(.2,.7,.25,1)' });
        });
    }

    afterNavigate(navigation => {
        const keyboardActivation = consumeEthosNavigation($page.url);
        void reveal(selectedId, navigation.type === 'link' && keyboardActivation);
    });

    onMount(() => {
        reducedMotion = prefersReducedMotion();
        if (typeof window.matchMedia !== 'function') return;
        return observeMotionPreference({
            onReduce: () => {
                reducedMotion = true;
                animation?.cancel();
                animation = null;
            },
            onAnimate: () => { reducedMotion = false; }
        });
    });

    onDestroy(() => {
        destroyed = true;
        cancelPending();
    });
</script>

<section class="board" aria-label="Three principles" data-reduced-motion={reducedMotion}>
    {#each ETHOS_ITEMS as item (item.id)}
        <EthosSheet {item} selected={selectedId === item.id} />
    {/each}
</section>

<style>
    .board {
        position: relative;
        isolation: isolate;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        align-items: start;
        gap: 50px;
        padding: 50px 28px 120px;
        color: var(--canvas-text);
        font-family: var(--font-body);
        line-height: normal;
    }
    @media (max-width: 1099px) {
        .board { display: block; padding: 24px 8px 45px; }
    }
    @media (max-width: 540px) {
        .board { padding-inline: 2px; }
    }
</style>
