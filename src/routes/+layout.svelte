<script lang="ts">
    import { base } from '$app/paths';
    import '$lib/styles/tokens.css';
    import '$lib/styles/global.css';
    import '$lib/styles/canvas.css';
    import {
        GOOGLE_FONTS_ORIGIN,
        GOOGLE_FONTS_STATIC_ORIGIN,
        OUTFIT_STYLESHEET_HREF
    } from '$lib/fonts';
    import { RippleBackground } from '../components/ripple';

    const GRAIN_OPACITY = 0.6;
</script>

<svelte:head>
    <link rel="preconnect" href={GOOGLE_FONTS_ORIGIN} />
    <link rel="preconnect" href={GOOGLE_FONTS_STATIC_ORIGIN} crossorigin="anonymous" />
    <link href={OUTFIT_STYLESHEET_HREF} rel="stylesheet" />
    <!-- Paint before hydration so direct loads and overscroll share the paper background. -->
    <style>
        body {
            background-color: var(--color-canvas-base);
        }
    </style>
</svelte:head>

<div
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 mix-blend-multiply"
    style:background-image="url({base}/grain.svg)"
    style:opacity={GRAIN_OPACITY}
></div>

<RippleBackground />

<slot />
