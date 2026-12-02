<script lang="ts">
    import { InlinePhrase } from '../inline-phrase';
    import { createBioActions } from './bio-actions';
    import type { WorkJump } from './types';
    import { calculateAge, yearsOfExperience } from '$lib/identity';

    let className: string = 'text-sm';
    export { className as class };
    export let onWorkJump: WorkJump | undefined = undefined;

    const ageInYears = calculateAge();

    $: actions = createBioActions(onWorkJump);
    $: yearsInExperience = yearsOfExperience();
</script>

<p class={className}>
    I'm a {ageInYears} year old software engineer with
    <InlinePhrase action={actions.years}>{yearsInExperience} years of experience</InlinePhrase
    > building and shipping production software at scale. I've lived in <InlinePhrase
        action={actions.places}
        class="page-link">8 different cities across 3 continents</InlinePhrase
    >, which has given me a broad perspective on technology and problem-solving.
    I recently completed my <InlinePhrase
        action={actions.work('amazon')}
        class="work-link"> placement at Amazon</InlinePhrase
    >, and am currently in my final year at the University of Bath, where I
    studied CS + AI. Previously, I worked on <InlinePhrase
        action={actions.work('msd')}
        class="work-link">LLMOps at MSD</InlinePhrase> and was a
    <InlinePhrase action={actions.work('criisp')} class="work-link">programming
    research assistant for CRIISP</InlinePhrase> at the University of Bath.
</p>
