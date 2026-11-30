<script lang="ts">
    import { base } from '$app/paths';
    import type { Experience } from '$lib/experiences';
    import { illustrationFor } from '$lib/experience-timeline';
    import { formatMonthIso } from '$lib/iso-month';

    export let experience: Experience;
    export let index: number;
    let open = false;
    let cover: HTMLButtonElement;
    let description: HTMLElement;

    $: illustration = illustrationFor(experience.id);
    $: descriptionId = `description-${experience.id}`;

    function toggle(): void {
        const restoreFocus = open && description.contains(document.activeElement);
        open = !open;
        if (restoreFocus) cover.focus({ preventScroll: true });
    }
</script>

<li class="stop" class:above={index % 2 === 0} class:below={index % 2 !== 0} class:is-open={open}
    data-id={experience.id} style:--accent={experience.accent} style:--accent-ink={illustration.ink}>
    <span class="dot" aria-hidden="true"></span>
    <span class="stem" aria-hidden="true"></span>
    <span class="year" aria-hidden="true">{experience.startMonthIso.slice(0, 4)}</span>
    <span class="doodle">
        <img src="{base}/experience-art/doodles/{illustration.kind}.svg" alt="" aria-hidden="true"
            data-doodle={illustration.kind} width="180" height="100" draggable="false" />
    </span>
    <article class="paper bg-canvas-raised">
        <h2>
            <button bind:this={cover} type="button" class="cover" aria-expanded={open}
                aria-controls={descriptionId} on:click={toggle}>
                {#if !open}
                    <span class="icon">
                        <img src="{base}/experience-art/illustrations/{illustration.kind}.svg" alt=""
                            aria-hidden="true" class="role-illustration" data-illustration={illustration.kind}
                            width="80" height="80" draggable="false" />
                    </span>
                {/if}
                <span class="company">{experience.company}</span>
                <span class="role">{experience.role}</span>
                <span class="dates text-canvas-muted">{formatMonthIso(experience.startMonthIso)} to {formatMonthIso(experience.endMonthIso)}</span>
                {#if !open}<span class="indicator" aria-hidden="true">+</span>{/if}
            </button>
        </h2>
        <section bind:this={description} id={descriptionId} class="flap" hidden={!open}
            aria-label={`${experience.company} details`} tabindex={open ? 0 : -1}>
            <p>{experience.description}</p>
        </section>
    </article>
</li>

<style>
    .stop {
        --tape-angle: -.7deg;
        --tape-edge: polygon(1% 0, 99% 0, 98% 8%, 100% 17%, 98% 28%, 100% 39%, 98.5% 51%, 100% 63%, 98% 75%, 100% 87%, 99% 100%, 0 99%, 1.5% 90%, 0 79%, 1.5% 67%, 0 54%, 1.5% 43%, 0 30%, 1.5% 19%, 0 8%);
        width: 350px;
        flex: none;
        height: 100%;
        position: relative;
    }
    .stop:nth-child(even) { --tape-angle: .8deg; }
    .stop:nth-child(3n) { --tape-angle: -.35deg; }
    .dot {
        position: absolute;
        left: calc(50% - 9px);
        top: calc(50% - 9px);
        width: 18px;
        height: 18px;
        border: 2px solid var(--accent-ink);
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 0 4px var(--timeline-paper);
    }
    .is-open .dot { box-shadow: 0 0 0 4px var(--timeline-paper), 0 0 0 6px color-mix(in srgb, var(--accent) 45%, transparent); }
    .stem { position: absolute; left: 50%; top: calc(50% - 25px); height: 18px; border-left: 2px solid var(--accent); }
    .below .stem { top: calc(50% + 7px); }
    .year { position: absolute; left: calc(50% - 22px); top: calc(50% + 25px); font: italic 21px 'Bradley Hand', 'Segoe Print', cursive; color: var(--accent-ink); transform: rotate(-4deg); }
    .below .year { top: calc(50% - 50px); transform: rotate(3deg); }
    .doodle { position: absolute; left: calc(50% - 80px); top: calc(50% + 78px); width: 160px; height: 90px; opacity: .65; pointer-events: none; }
    .below .doodle { top: calc(50% - 168px); }
    .paper {
        position: absolute;
        left: 0;
        right: 0;
        bottom: calc(50% + 25px);
        max-height: calc(50% - 35px);
        border: 2px solid var(--accent);
        border-left-width: 6px;
        border-radius: 3px 5px 7px 4px;
        box-shadow: 3px 4px 0 color-mix(in srgb, var(--accent) 22%, transparent), 0 7px 18px color-mix(in srgb, var(--timeline-ink) 7%, transparent);
        display: flex;
        flex-direction: column;
    }
    .below .paper { bottom: auto; top: calc(50% + 25px); }
    h2 { margin: 0; font-size: inherit; flex: none; position: relative; isolation: isolate; }
    h2::before, h2::after {
        content: '';
        position: absolute;
        pointer-events: none;
        clip-path: var(--tape-edge);
        transform: rotate(var(--tape-angle));
        transition: transform .18s ease, filter .18s ease;
    }
    h2::before { inset: -3px -10px; z-index: -2; background: color-mix(in srgb, var(--accent) 70%, var(--accent-ink)); }
    h2::after {
        inset: 0 -7px;
        z-index: -1;
        background: repeating-linear-gradient(94deg, transparent 0 7px, color-mix(in srgb, var(--timeline-paper) 16%, transparent) 7px 8px), var(--timeline-raised);
    }
    .is-open h2::after { background-color: color-mix(in srgb, var(--accent) 27%, var(--timeline-raised)); }
    .stop:not(.is-open) h2:hover::before, .stop:not(.is-open) h2:hover::after { transform: translateY(-3px) rotate(var(--tape-angle)); filter: brightness(1.025); }
    .cover { width: 100%; height: var(--cover-height); position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 20px; grid-template-rows: minmax(56px, 1fr) auto auto auto; gap: 5px 10px; align-content: end; border: 0; background: none; text-align: left; padding: 14px 22px 16px; border-radius: 3px; cursor: pointer; }
    .icon { grid-column: 1; grid-row: 1; width: 68px; height: 68px; align-self: start; transition: transform .18s ease; }
    .company { grid-column: 1 / -1; grid-row: 2; font-size: 25px; font-weight: 500; line-height: 1.08; overflow-wrap: anywhere; }
    .role { grid-column: 1 / -1; grid-row: 3; font-size: 15px; font-weight: 300; line-height: 1.2; overflow-wrap: anywhere; }
    .dates { grid-column: 1 / -1; grid-row: 4; font-size: 12px; font-weight: 300; }
    .indicator { grid-column: 2; grid-row: 1; font-size: 24px; line-height: 1; justify-self: end; color: var(--accent-ink); }
    .icon img, .doodle img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .cover:hover .icon { transform: rotate(-6deg) translateY(-2px); }
    .flap { min-height: 0; flex: 0 1 auto; overflow-y: auto; padding: 22px 22px 28px; border-top: 2px solid var(--accent); background: linear-gradient(color-mix(in srgb, var(--accent) 12%, transparent), transparent 14px); animation: unfold .25s ease-out; transform-origin: top; }
    .flap[hidden] { display: none; }
    .flap p { font-size: 16px; line-height: 1.6; margin: 0; font-weight: 300; }
    button:focus-visible, .flap:focus-visible { outline: 2px solid var(--timeline-ink); outline-offset: -5px; }
    @keyframes unfold { from { opacity: 0; transform: scaleY(.94); } to { opacity: 1; transform: none; } }

    @media (min-width: 1024px) and (min-height: 561px) and (max-height: 720px) {
        .cover { grid-template-columns: minmax(0, 1fr) 38px; grid-template-rows: 1fr auto auto; gap: 4px 10px; padding: 12px 18px; }
        .icon { grid-column: 2; grid-row: 1; width: 36px; height: 36px; align-self: start; }
        .company { grid-column: 1; grid-row: 1; font-size: 20px; align-self: start; }
        .role { grid-row: 2; font-size: 13px; }
        .dates { grid-row: 3; font-size: 11px; }
        .indicator { position: absolute; right: 10px; top: auto; bottom: 10px; font-size: 18px; }
        .doodle { width: 125px; height: 70px; left: calc(50% - 62px); top: calc(50% + 61px); opacity: .55; }
        .below .doodle { top: calc(50% - 130px); }
        .flap { padding: 10px 18px 20px; }
        .flap p { font-size: 15px; line-height: 1.55; }
    }
    @media (max-width: 1023px), (max-height: 560px) {
        .stop { width: auto; height: auto; padding-bottom: 30px; --tape-angle: -.35deg; }
        .stop:nth-child(even) { --tape-angle: .35deg; }
        .paper, .below .paper { position: relative; top: auto; bottom: auto; max-height: none; }
        .dot { left: -30px; top: 32px; }
        .stem, .below .stem { left: -15px; top: 40px; height: 0; width: 15px; border-left: 0; border-top: 2px solid var(--accent); }
        .year, .doodle { display: none; }
        .cover { height: auto; min-height: 136px; grid-template-columns: 48px minmax(0, 1fr) 16px; grid-template-rows: auto auto auto; gap: 5px 12px; padding: 20px 16px; align-content: center; }
        .icon { grid-column: 1; grid-row: 1 / 4; width: 48px; height: 48px; }
        .company { grid-column: 2; grid-row: 1; font-size: 21px; }
        .role { grid-column: 2; grid-row: 2; font-size: 13px; }
        .dates { grid-column: 2; grid-row: 3; font-size: 11px; }
        .indicator { position: static; grid-column: 3; grid-row: 1; font-size: 20px; }
        h2::before { inset-inline: -7px; }
        h2::after { inset-inline: -4px; }
        .flap { overflow: visible; padding: 20px; animation: none; }
        .flap p { font-size: 16px; line-height: 1.65; }
    }
    .is-open .cover { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; height: auto; min-height: 0; padding: 18px 22px; }
    .is-open .company { font-size: 22px; line-height: 1.2; }
    .is-open .role { font-size: 14px; line-height: 1.4; }
    .is-open .dates { font-size: 12px; line-height: 1.5; }
    @media (prefers-reduced-motion: reduce) {
        .flap { animation: none; }
        .icon, h2::before, h2::after { transition: none; }
        .cover:hover .icon { transform: none; }
        .stop:not(.is-open) h2:hover::before, .stop:not(.is-open) h2:hover::after { transform: rotate(var(--tape-angle)); filter: none; }
    }
</style>
