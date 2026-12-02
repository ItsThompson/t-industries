<script lang="ts">
    import { base } from '$app/paths';
    import { CANVAS_PATH } from '$lib/routes';
    import { EthosCanvas } from '../../../components/ethos-canvas';
    import { Seo } from '../../../components/seo';
</script>

<Seo
    title="Ethos on Canvas | Thompson Tong"
    description="Explore Thompson Tong's principles: global perspective, continuous learning, and impactful purpose, with experiences that put each into practice."
/>

<main class="ethos-page relative font-outfit text-canvas-ink">
    <header>
        <a href={`${base}${CANVAS_PATH}`} class="back text-canvas-muted canvas-focus-strong">← Back to the canvas</a>
        <h1>Ethos.</h1>
    </header>
    <EthosCanvas />
</main>

<style>
    .ethos-page { max-width: 1480px; margin: auto; padding: 0 40px; }
    header { padding: 33px 16px 12px; }
    .back { display: inline-block; font-size: 13px; text-decoration: none; margin-bottom: 14px; }
    .back:hover { color: inherit; }
    h1 { margin: 0; font-size: clamp(44px, 5vw, 68px); line-height: 1.05; letter-spacing: -.045em; font-weight: 400; }
    @media (min-width: 1100px) and (max-width: 1280px) {
        .ethos-page { padding-inline: 24px; }
    }
    @media (max-width: 1099px) {
        .ethos-page { max-width: 760px; padding-inline: 24px; }
        header { padding: 30px 0 10px; }
    }
    @media (max-width: 540px) {
        .ethos-page { padding-inline: 20px; }
    }
</style>
