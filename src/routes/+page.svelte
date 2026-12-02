<script lang="ts">
    import { onMount } from 'svelte';
    import { base } from '$app/paths';
    import { BioDescription } from '../components/bio';
    import { NameToggle } from '../components/name-toggle';
    import { Seo } from '../components/seo';
    import { OpeningComposition, MarginObjects } from '../components/decorations';
    import { SocialRow } from '../components/social-row';
    import { WorkArrow } from '../components/work-arrow';
    import { WorkEntry } from '../components/work-entry';
    import { CurrentInterests } from '../components/current-interests';
    import { InlinePhrase } from '../components/inline-phrase';
    import { captureEthosNavigation } from '../components/ethos-board';
    import type { BioWorkId } from '../components/bio';
    import { ACCENTS } from '$lib/accents';
    import { highlightHref } from '$lib/deep-links';
    import { ETHOS_ITEMS } from '$lib/ethos';
    import { experienceAnchorId, highlights } from '$lib/experiences';
    import { projectPageUrl } from '$lib/github';
    import { proseSeparatorAfter } from '$lib/prose';
    import { EXPERIENCE_PATH, ETHOS_PATH } from '$lib/routes';
    import type { PageData } from './$types';

    export let data: PageData;

    let workArrow: WorkArrow;
    let markedId: string | null = null;
    let showDecorations = false;

    function handleWorkJump(id: BioWorkId, trigger: HTMLElement, event: MouseEvent): void {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const experience = highlights().find((highlight) => highlight.id === id);
        const entry = experience ? document.getElementById(experienceAnchorId(id)) : null;
        if (!experience || !entry) return;

        const keyboard = event.detail === 0;
        const drew =
            workArrow?.tryDraw({
                trigger,
                entry,
                accent: experience.accent,
                pointerInClientCoordinates: keyboard ? null : { x: event.clientX, y: event.clientY },
                keyboard,
            }) ?? false;

        if (!drew) {
            markedId = id;
            return;
        }

        event.preventDefault();
        markedId = null;
        if (keyboard) entry.focus();
    }

    onMount(() => {
        const hash = window.location.hash.slice(1);
        const linked = highlights().find(
            (experience) => experienceAnchorId(experience.id) === hash,
        );
        markedId = linked ? linked.id : null;
    });
</script>

<Seo
    title="Thompson Tong | Software Engineer"
    description="Thompson Tong is a software engineer and CS + AI student at the University of Bath. Experience at Amazon, MSD, and the CRIISP research group."
    profilePage
/>

<div data-decoration-page class="relative isolate min-h-dvh font-outfit text-ink">
    <div class="home-content mx-auto max-w-3xl px-6">
        <OpeningComposition visible={showDecorations}>
            <div class="intro-identity">
                <img
                    class="intro-portrait"
                    src="https://avatars.githubusercontent.com/itsthompson"
                    alt="Thompson Tong"
                    width="120"
                    height="120"
                    decoding="async"
                />
                <h1 class="intro-heading text-4xl font-medium leading-tight tracking-[-0.012em]">
                    <span class="block font-normal text-muted">Hi, my name is</span>
                    <NameToggle
                        pressed={showDecorations}
                        onToggle={() => { showDecorations = !showDecorations; }}
                    />
                </h1>
            </div>
        </OpeningComposition>

        <div class="home-text space-y-4">
            <BioDescription
                class="body-copy"
                onWorkJump={handleWorkJump}
            />
            <CurrentInterests />
            {#if data.projects.length > 0}
                <p class="body-copy">
                    I built
                    {#each data.projects as project, index}<a
                            href={projectPageUrl(project)}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="project-link"
                            >{project.name}<span
                                aria-hidden="true"
                                class="ml-[0.12em] text-[0.75em] text-muted">&#8599;</span
                            ></a
                        >{proseSeparatorAfter(index, data.projects.length)}{/each}.
                </p>
            {/if}
        </div>

        <MarginObjects visible={showDecorations} />

        <section>
            <h2
                class="mb-4 mt-12 section-label"
            >
                Work
            </h2>
            {#each highlights() as experience}
                <WorkEntry {experience} marked={markedId === experience.id} />
            {/each}
            <a
                href={`${base}${EXPERIENCE_PATH}`}
                class="mt-2 inline-block text-link"
                >View all experience</a
            >
        </section>

        <section>
            <h2
                class="mb-4 mt-12 section-label"
            >
                Ethos
            </h2>
            <p class="body-copy">
                If I were to reduce my human experience to an optimization problem, my objective function would optimize for
                {#each ETHOS_ITEMS as item, index}<InlinePhrase
                        action={{
                            kind: 'navigate',
                            target: item.id,
                            accent: ACCENTS.primary,
                            href: highlightHref(ETHOS_PATH, item.id),
                            onActivate: captureEthosNavigation,
                            card: { label: item.title, note: 'Click to read more.' },
                        }}
                        class="inline-link">{item.title.toLowerCase()}</InlinePhrase
                    >{proseSeparatorAfter(index, ETHOS_ITEMS.length)}{/each}.
            </p>
        </section>

        <div class="home-text"><SocialRow /></div>
    </div>

    <WorkArrow bind:this={workArrow} />
</div>

<style>
    .home-content {
        padding-top: 52px;
        padding-bottom: 94px;
    }

    section, .home-text {
        position: relative;
        z-index: 2;
    }

    .intro-identity {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
    }

    .intro-portrait {
        width: clamp(120px, 20vw, 200px);
        height: auto;
        aspect-ratio: 1;
        border-radius: 50% !important;
        object-fit: cover;
    }

    .intro-heading {
        max-width: 370px;
        text-align: center;
    }

    @media (max-width: 720px) {
        .home-content { padding: 30px 26px 60px; }
        .intro-heading { max-width: 320px; font-size: 33px; }
    }

    @media (max-width: 390px) {
        .home-content { padding-inline: 20px; }
        .intro-heading { font-size: 28px; }
    }
</style>
