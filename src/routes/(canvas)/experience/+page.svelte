<script lang="ts">
    import { tick } from 'svelte';
    import { afterNavigate } from '$app/navigation';
    import { base } from '$app/paths';
    import { CANVAS_PATH } from '$lib/routes';
    import Seo from '../../../components/Seo.svelte';
    import { ExperienceTimeline } from '../../../components/canvas/experience-timeline';

    let timeline: ExperienceTimeline;

    async function resetEntry(): Promise<void> {
        timeline.reset();
        await tick();
        window.scrollTo(0, 0);
    }

    afterNavigate(resetEntry);
</script>

<svelte:window on:pageshow={(event) => { if (event.persisted) void resetEntry(); }} />

<Seo
    title="Experience on Canvas | Thompson Tong"
    description="Explore Thompson Tong's work in engineering, AI, research, and programming education through an illustrated timeline with complete role descriptions."
/>

<main class="experience-page relative font-outfit text-canvas-ink">
    <header>
        <div>
            <a href={`${base}${CANVAS_PATH}`} class="back text-canvas-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas-ink">← Back to the canvas</a>
            <h1>Experience</h1>
        </div>
    </header>
    <ExperienceTimeline bind:this={timeline} />
</main>

<style>
    .experience-page { height: 100dvh; display: flex; flex-direction: column; }
    header { padding: 22px 36px 12px; flex: none; }
    .back { font-size: 13px; text-decoration: none; }
    h1 { font-size: 32px; font-weight: 400; line-height: 1.2; letter-spacing: -.02em; margin: 15px 0 0; }
    @media (min-width: 1024px) and (max-height: 720px) {
        header { padding-top: 12px; }
        h1 { margin-top: 8px; font-size: 27px; }
    }
    @media (min-width: 1024px) and (max-height: 560px) {
        header > div { display: flex; align-items: center; gap: 24px; }
        h1 { margin: 0; }
    }
    @media (max-width: 1023px) {
        .experience-page { height: auto; min-height: 100dvh; }
        header { padding: 28px 25px 10px; }
        h1 { font-size: 34px; margin: 25px 0 10px; }
    }
</style>
