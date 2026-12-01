<script lang="ts">
    import { canvasHref } from '$lib/canvas-origin';
    import { Age } from '../../../components/age';
    import { Link } from '../../../components/terminal/external-link';
    import { Compartment, SectionHeading, MetadataBar } from '../../../components/terminal/industrial';
    import { TerminalBioDescription } from '../../../components/terminal/bio';
    import { RndList } from '../../../components/terminal/current-interests';
    import { Seo } from '../../../components/seo';
    import { getSystemTime } from '$lib/terminal/clock';
    import { BIO_NAME, BIO_TITLE, SOCIAL_LINKS } from '$lib/bio';
    import { onMount } from 'svelte';

    let systemTime = getSystemTime();

    onMount(() => {
        const systemTimeInterval = setInterval(() => {
            systemTime = getSystemTime();
        }, 1000);

        return () => clearInterval(systemTimeInterval);
    });
</script>

<Seo
    title="Terminal | Thompson Tong"
    description="Thompson Tong is a software engineer and CS + AI student at the University of Bath. Experience at Amazon, MSD, and CRIISP. His current interests live here."
/>

<MetadataBar position="top">
    <span>{systemTime}</span>
</MetadataBar>

<div class="mt-4 mb-6">
    <SectionHeading level={2} text="IDENTITY" />
</div>

<div class="grid grid-cols-12 gap-4">
    <!-- Bio: span 8 on desktop, full width on mobile -->
    <div class="col-span-12 md:col-span-8">
        <Compartment title="BIO">
            <div class="space-y-3">
                <h1 class="text-lg font-bold text-white">{BIO_NAME}</h1>
                <p class="text-sm font-mono text-secondary-100">
                    {BIO_TITLE}
                </p>
                <TerminalBioDescription class="text-sm font-mono text-secondary-100 leading-relaxed" />
                <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-2">
                    <p class="label-xs text-secondary-200">AGE: <Age /> YRS</p>
                    <a
                        href={canvasHref()}
                        aria-label="Open the canvas page"
                        class="label-xs text-primary transition-colors duration-150 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >ALTER EGO &#8594;</a
                    >
                </div>
            </div>
        </Compartment>
    </div>

    <!-- Sidebar: CONNECTIONS + R&D stacked, span 4 -->
    <div class="col-span-12 md:col-span-4 flex flex-col gap-4">
        <Compartment title="CONNECTIONS">
            <div class="space-y-3">
                {#each SOCIAL_LINKS as link}
                    <div>
                        <Link href={link.href} name={link.name} />
                    </div>
                {/each}
            </div>
        </Compartment>

        <Compartment title="CURRENT INTERESTS">
            <RndList />
        </Compartment>
    </div>
</div>
