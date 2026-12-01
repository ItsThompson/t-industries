<script lang="ts">
    import { Age } from '../age';
    import { InlinePhrase, lastingPhraseAppearance, type PhraseAppearance } from '../inline-phrase';
    import { createBioActions } from './bio-actions';
    import type { BioActions } from './types';
    import { yearsOfExperience } from '$lib/identity';

    let className: string = 'text-sm';
    export { className as class };
    export let actions: BioActions = createBioActions();
    export let appearance: PhraseAppearance = lastingPhraseAppearance;

    $: yearsInExperience = yearsOfExperience();
</script>

<p class={className}>
    I'm a <Age floored={true} /> year old software engineer with
    <InlinePhrase action={actions.years} {appearance}>{yearsInExperience} years of experience</InlinePhrase
    >
    building and shipping production software at scale. I've lived in <InlinePhrase
        action={actions.places}
        class="canvas-page-link"
        {appearance}>8 different cities across 3 continents</InlinePhrase
    >, which has given me a broad perspective on technology and problem-solving. I had
    just completed my <InlinePhrase action={actions.work('amazon')} {appearance} class="canvas-work-link"
        >placement at Amazon</InlinePhrase
    >, and finishing my final year at the
    University of Bath, where I studied CS + AI. Previously, I worked on
    <InlinePhrase action={actions.work('msd')} {appearance} class="canvas-work-link">LLMOps at MSD</InlinePhrase> and was a
    <InlinePhrase action={actions.work('criisp')} {appearance} class="canvas-work-link">programming research assistant for CRIISP</InlinePhrase> at the
    University of Bath.
</p>
