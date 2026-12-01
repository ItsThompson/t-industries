<script lang="ts">
    import { BioDescription } from '../../bio';
    import { CityMapModal } from '../city-map-modal';
    import { OldSiteModal } from '../old-site-modal';
    import { BIO_OLD_SITE_ACTION } from '$lib/terminal/bio-links';
    import { createTerminalBioActions } from './actions';
    import { terminalPhraseAppearance } from './appearance';

    let className = 'text-sm';
    export { className as class };

    let openModal: { kind: 'map' | 'oldSite'; openedByKeyboard: boolean } | null = null;

    // Keyboard activation restores focus; pointer activation leaves no focus behind.
    function openMap(event: MouseEvent): void {
        openModal = { kind: 'map', openedByKeyboard: event.detail === 0 };
    }

    function openOldSite(event: MouseEvent): void {
        openModal = { kind: 'oldSite', openedByKeyboard: event.detail === 0 };
    }

    function closeModal(): void {
        openModal = null;
    }

    const actions = createTerminalBioActions({ openMap, openOldSite });
</script>

<BioDescription class={className} {actions} appearance={terminalPhraseAppearance} />

{#if openModal?.kind === 'map'}
    <CityMapModal restoreFocus={openModal.openedByKeyboard} onClose={closeModal} />
{/if}
{#if openModal?.kind === 'oldSite'}
    <OldSiteModal
        action={BIO_OLD_SITE_ACTION}
        restoreFocus={openModal.openedByKeyboard}
        onClose={closeModal}
    />
{/if}
