<script lang="ts">
    import { base } from '$app/paths';
    import { ACCENTS } from '$lib/accents';
    import { InlinePhrase } from '../inline-phrase';

    export let pressed: boolean;
    export let onToggle: () => void;

    let hasBeenActivated = false;
</script>

<span class="name-toggle">
    <InlinePhrase action={{
        kind: 'toggle',
        target: 'home-decorations',
        accent: ACCENTS.primary,
        pressed,
        onActivate: () => {
            hasBeenActivated = true;
            onToggle();
        },
    }}>Thompson Tong</InlinePhrase>
    {#if !hasBeenActivated}
        <span class="name-hint" aria-hidden="true">
            <img src="{base}/name-hint-arrow.svg" alt="" width="64" height="48" draggable="false" />
            <span>click me</span>
        </span>
    {/if}
</span>

<style>
    .name-toggle {
        position: relative;
        display: inline-block;
    }

    .name-hint {
        position: absolute;
        top: calc(100% + 8px);
        right: -24px;
        display: flex;
        align-items: flex-end;
        gap: 2px;
        color: var(--muted);
        font-family: 'Bradley Hand', 'Segoe Print', cursive;
        font-size: var(--text-action-size);
        font-weight: var(--font-weight-light);
        line-height: var(--text-leading-normal);
        letter-spacing: normal;
        white-space: nowrap;
        transform: rotate(-7deg);
        pointer-events: none;
        user-select: none;
    }

    .name-hint img {
        flex: none;
        width: 64px;
        height: 48px;
        opacity: 0.65;
    }

    @media (min-width: 721px) {
        .name-hint {
            top: auto;
            right: auto;
            bottom: calc(100% - 8px);
            left: calc(100% - 16px);
            align-items: flex-start;
        }

        .name-hint img {
            transform: scaleY(-1);
        }
    }
</style>
