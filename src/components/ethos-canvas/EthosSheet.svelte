<script lang="ts">
    import { base } from '$app/paths';
    import { CANVAS_ETHOS_PATH } from '$lib/routes';
    import { ethosAnchorId, type EthosItem } from '$lib/ethos';
    import { highlightHref } from '$lib/deep-links';
    import { ETHOS_APPEARANCE } from './appearance';
    import { captureEthosNavigation } from './navigation-intent';

    export let item: EthosItem;
    export let selected = false;
    $: appearance = ETHOS_APPEARANCE[item.id];
</script>

<div
    class="placement"
    style:--angle={appearance.rotation}
    style:--mobile-angle={appearance.mobileRotation}
    style:--offset={appearance.offset}
>
    <article
        id={ethosAnchorId(item.id)}
        class="principle"
        tabindex="-1"
        aria-labelledby="title-{item.id}"
        data-ethos-id={item.id}
        data-selected={selected}
        style:--accent={appearance.accent}
        style:--label-ink={appearance.labelInk}
        style:--selected-paper={appearance.selectedPaper}
    >
        <div class="paper-top"><span class="note-number">{appearance.number}</span></div>
        <div class="note-heading">
            <img class="doodle" src="{base}/ethos-art/{appearance.illustration}.svg" alt="" draggable="false" width="120" height="108" />
            <h2>
                <a
                    id="title-{item.id}"
                    class="select-note"
                    href={highlightHref(CANVAS_ETHOS_PATH, item.id)}
                    data-sveltekit-noscroll
                    aria-current={selected ? 'true' : undefined}
                    on:click={captureEthosNavigation}
                >{item.title}</a>
            </h2>
        </div>
        <div class="belief-section">
            <span class="field-label">Principle</span>
            <p class="belief">{item.description}</p>
        </div>
        <div class="practice-section">
            <h3 class="field-label">In practice</h3>
            <p class="practice">{item.walkingTheWalk}</p>
        </div>
    </article>
</div>

<style>
    .placement {
        position: relative;
        min-width: 0;
        margin-top: var(--offset);
    }
    .principle {
        position: relative;
        padding: 30px;
        background: var(--canvas-paper-raised);
        border: 1px solid #d9d2c533;
        border-radius: 2px 3px 6px 2px;
        transform: rotate(var(--angle));
        box-shadow: 0 7px 14px #39332012, 0 1px 3px #39332012;
        transition: translate 200ms ease, box-shadow 200ms ease, background-color 260ms ease;
    }
    .principle::before {
        content: '';
        position: absolute;
        top: -12px;
        left: calc(50% - 36px);
        width: 72px;
        height: 25px;
        background: #d8c9a8a1;
        transform: rotate(-4deg);
        clip-path: polygon(2% 0,98% 3%,100% 18%,98% 43%,100% 76%,97% 100%,1% 97%,3% 75%,0 51%,3% 22%);
    }
    .principle[data-selected='true'] { background-color: var(--selected-paper); }
    .principle:focus { outline: none; }
    .principle:focus-visible, .select-note:focus-visible {
        outline: 2px solid var(--canvas-text);
        outline-offset: 5px;
    }
    .principle:has(.select-note:hover), .principle:focus-within {
        translate: 0 -4px;
        box-shadow: 0 12px 22px #3933201a;
    }
    .paper-top {
        display: flex;
        align-items: center;
        height: 20px;
        border-bottom: 1px solid #d4cec1;
        padding-bottom: 14px;
        margin-bottom: 16px;
    }
    .note-number { font-size: 11px; letter-spacing: 0.1em; color: var(--label-ink); }
    .note-heading { position: relative; }
    .doodle {
        width: 120px;
        height: 108px;
        object-fit: contain;
        display: block;
        margin: 0 auto 12px;
        user-select: none;
        transition: transform 250ms;
    }
    h2 {
        font-size: 27px;
        line-height: 1.05;
        letter-spacing: -0.025em;
        font-weight: 400;
        margin: 0 0 24px;
        max-width: 250px;
        min-width: 0;
    }
    .select-note {
        color: inherit;
        text-decoration: none;
        text-decoration-color: var(--accent);
        -webkit-tap-highlight-color: transparent;
    }
    .select-note:hover, .principle[data-selected='true'] .select-note {
        text-decoration: underline;
        text-decoration-color: var(--accent);
        text-decoration-thickness: 1px;
        text-underline-offset: 6px;
    }
    .principle[data-selected='true'] .select-note { text-decoration-thickness: 2px; }
    .principle:has(.select-note:hover) .doodle { transform: rotate(-5deg) translateY(-3px); }
    .field-label {
        display: block;
        font-size: 9px;
        font-weight: 500;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--label-ink);
        margin: 0 0 8px;
    }
    .belief, .practice { font-size: 15px; font-weight: 300; line-height: 1.6; margin: 0; }
    .practice-section { margin-top: 23px; padding-top: 20px; border-top: 1px solid #d4cec1; }
    @media (min-width: 1100px) and (max-width: 1280px) {
        .belief, .practice { font-size: 14px; }
        .principle { padding-inline: 22px; }
    }
    @media (max-width: 1099px) {
        .placement { margin: 26px 0 38px; }
        .principle { padding: 24px 26px 30px; transform: rotate(var(--mobile-angle)); }
        .paper-top { height: auto; padding-bottom: 10px; }
        .note-heading { display: flex; align-items: center; gap: 20px; margin: 0 0 25px; }
        .doodle { flex: 0 0 88px; width: 88px; height: 80px; margin: 0; }
        h2 { font-size: 27px; margin: 0; }
        .belief, .practice { font-size: 16px; line-height: 1.65; }
        .field-label { font-size: 10px; }
    }
    @media (max-width: 540px) {
        .principle { padding-inline: 23px; }
        .note-heading { gap: 14px; }
        .doodle { flex-basis: 76px; width: 76px; height: 74px; }
        h2 { font-size: 24px; }
    }
    :global([data-reduced-motion='true']) .principle,
    :global([data-reduced-motion='true']) .doodle { transition: none; }
    :global([data-reduced-motion='true']) .principle { translate: none; }
    :global([data-reduced-motion='true']) .principle .doodle { transform: none; }
    @media (prefers-reduced-motion: reduce) {
        .principle, .doodle { transition: none; }
        .principle:has(.select-note:hover), .principle:focus-within { translate: none; }
        .principle:has(.select-note:hover) .doodle { transform: none; }
    }
</style>
