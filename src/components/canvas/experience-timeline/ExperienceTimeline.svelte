<script lang="ts">
    import { chronologicalExperiences } from '$lib/experience-timeline';
    import { THEME_COLORS } from '$lib/theme';
    import ExperienceCard from './ExperienceCard.svelte';

    let scroller: HTMLDivElement;
    let generation = 0;
    const roles = chronologicalExperiences();

    export function reset(): void {
        generation += 1;
        scroller.scrollLeft = 0;
        scroller.scrollTop = 0;
    }
</script>

<div bind:this={scroller} class="timeline-pane" role="region" aria-label="Experience timeline"
    tabindex="0"
    style:--timeline-paper={THEME_COLORS.canvas.base} style:--timeline-ink={THEME_COLORS.canvas.ink}
    style:--timeline-muted={THEME_COLORS.canvas.muted} style:--timeline-raised={THEME_COLORS.canvas.raised}>
    <ol class="timeline">
        {#key generation}
            {#each roles as experience, index (experience.id)}
                <ExperienceCard {experience} {index} />
            {/each}
        {/key}
    </ol>
</div>

<style>
    .timeline-pane { min-height: 0; flex: 1; overflow-x: scroll; overflow-y: hidden; position: relative; }
    .timeline-pane:focus-visible { outline: 2px solid var(--timeline-ink); outline-offset: -3px; }
    .timeline { --cover-height: 208px; display: flex; gap: 30px; width: max-content; min-width: 100%; height: 100%; position: relative; padding: 0 40px; isolation: isolate; list-style: none; margin: 0; }
    .timeline::before { content: ''; position: absolute; left: 40px; right: 40px; top: 50%; border-top: 2px solid color-mix(in srgb, var(--timeline-muted) 45%, transparent); z-index: -1; }
    @media (min-width: 1024px) and (max-height: 720px) {
        .timeline { --cover-height: clamp(100px, calc((100dvh - 148px) / 4), 184px); }
    }
    @media (min-width: 1024px) and (max-height: 560px) {
        .timeline { --cover-height: 96px; }
    }
    @media (max-width: 1023px) {
        .timeline-pane { overflow: visible; flex: none; }
        .timeline { display: block; width: auto; height: auto; padding: 20px 25px 10px 48px; min-width: 0; }
        .timeline::before { left: 26px; right: auto; top: 20px; bottom: 10px; width: 1px; border-top: 0; background: color-mix(in srgb, var(--timeline-muted) 55%, transparent); }
    }
</style>
