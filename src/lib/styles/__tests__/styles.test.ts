import { describe, expect, it } from 'vitest';
import { THEME_COLORS } from '../../theme';
import { declarationsFor, resolvedTreatment, treatmentFor } from './stylesheet';
import rootLayout from '../../../routes/+layout.svelte?raw';
import tokens from '../tokens.css?raw';
import site from '../site.css?raw';

describe('canonical palette', () => {
    it('exposes the actual theme colors and their channels without another palette', () => {
        const variables = declarationsFor(':root');
        expect(variables['--color-primary']).toBe(THEME_COLORS.primary);
        for (const [role, color] of Object.entries(THEME_COLORS)) {
            expect(variables[`--color-${role}`]).toBe(color);
            const channels = color.slice(1).match(/../g)!.map((channel) => parseInt(channel, 16));
            expect(variables[`--color-${role}-rgb`]).toBe(channels.join(','));
        }
        expect(tokens + site).not.toMatch(/#[\da-f]{3,8}\b|rgba?\(\s*\d/i);
    });

    it('keeps route backgrounds in prerendered head styles and loads shared treatments at root', () => {
        expect(rootLayout).toMatch(/<svelte:head>[\s\S]*background-color: var\(--paper\)/);
        for (const file of ['tokens.css', 'global.css', 'site.css']) expect(rootLayout).toContain(file);
        expect(site).not.toMatch(/(?:^|\})\s*(?:body|html|a|button)\s*\{/);
    });
});

describe('site typography', () => {
    it('inspects shared treatments without merging unrelated utility classes', () => {
        expect(treatmentFor('body-copy text-4xl')).toEqual(resolvedTreatment('.body-copy'));
        expect(treatmentFor('text-4xl')).toEqual({});
        expect(treatmentFor('focus-ring-strong', ':focus-visible')).toEqual(resolvedTreatment('.focus-ring-strong:focus-visible'));
    });
    it('preserves exact home prose measurements without changing distinct text roles', () => {
        expect(resolvedTreatment('.body-copy')).toMatchObject({
            'font-size': '1.1875rem', 'font-weight': '300', 'line-height': '1.65',
        });
        expect(resolvedTreatment('.work-summary')).toMatchObject({
            'font-size': '1rem', 'font-weight': '300', 'line-height': '1.625',
        });
        expect(resolvedTreatment('.status-copy')).toMatchObject({
            'font-size': '0.9375rem', 'line-height': '1.5',
        });
    });

    it('resolves the body family through the same token on every font-outfit consumer', () => {
        expect(resolvedTreatment('.font-outfit')['font-family']).toBe("'Outfit', system-ui, sans-serif");
    });

    it('keeps section labels distinct from tooltip labels', () => {
        expect(resolvedTreatment('.section-label')).toMatchObject({
            'font-size': '10px', 'font-weight': '600', 'letter-spacing': '0.14em',
            'text-transform': 'uppercase', color: THEME_COLORS.muted,
        });
        expect(resolvedTreatment('.note-label')).toMatchObject({
            'font-size': '10px', 'font-weight': '600', 'letter-spacing': '0.1em',
            color: THEME_COLORS.ink,
        });
        expect(resolvedTreatment('.note-copy')).toMatchObject({
            'font-size': '13px', 'font-weight': '300', 'line-height': '1.5',
        });
    });
});

describe('site interactions', () => {
    it('clones wrapped highlights and preserves exact spacing, radius, alpha, and hover behavior', () => {
        expect(resolvedTreatment('.highlight-band')).toMatchObject({
            'background-color': 'rgba(var(--band), var(--band-alpha))',
            'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone',
            'padding-inline': '0.18em', 'padding-block': '0.04em',
            'margin-inline': '-0.02em', 'border-radius': '3px',
            'transition-duration': '150ms',
            'transition-timing-function': 'cubic-bezier(0.4, 0, 0.2, 1)',
        });
        expect(declarationsFor('.highlight-band:hover')['background-color']).toBe('rgba(var(--band), var(--band-alpha-hover))');
    });

    it.each(['inline-link', 'work-link', 'page-link'])('underlines %s before hover without changing text color', className => {
        const treatment = resolvedTreatment(`.highlight-band.${className}`);

        expect(treatment).toMatchObject({
            'text-decoration-line': 'underline',
            'text-decoration-color': 'rgb(var(--band))',
            'text-decoration-thickness': '2px',
            'text-underline-offset': '3px',
        });
        expect(treatment.color).toBeUndefined();
    });

    it('keeps underline-only links clickable without changing text or underline color on hover and focus', () => {
        expect(resolvedTreatment('.highlight-band.inline-link').cursor).toBe('pointer');
        for (const state of [':hover', ':focus-visible']) {
            const treatment = resolvedTreatment(`.highlight-band.inline-link${state}`);
            expect(treatment.color).toBeUndefined();
            expect(treatment['text-decoration-color']).toBeUndefined();
        }
        expect(declarationsFor('.highlight-band.inline-link::after')).toEqual({});
    });

    it('adds a decorative downward arrow that stays with the preceding word', () => {
        expect(resolvedTreatment('.highlight-band.work-link::after')).toMatchObject({
            content: "'\\2060\\00a0\\2193' / ''",
            'font-size': '0.75em',
        });
        expect(declarationsFor('.work-link::after')).toEqual({});
        expect(declarationsFor('.highlight-band::after')).toEqual({});
    });

    it('adds a decorative right arrow to page links without separating it from the last word', () => {
        expect(resolvedTreatment('.highlight-band.page-link::after')).toMatchObject({
            content: "'\\2060\\00a0\\2192' / ''",
            'font-size': '0.75em',
        });
        expect(declarationsFor('.page-link::after')).toEqual({});
        expect(declarationsFor('.highlight-band::after')).toEqual({});
    });

    it('preserves CTA borders and project underlines as different link treatments', () => {
        expect(resolvedTreatment('.text-link')).toMatchObject({
            'border-bottom-width': '2px', 'border-color': 'rgba(255,99,99, 0.55)',
            'padding-bottom': '1px', 'font-size': '0.9375rem', 'font-weight': '500',
        });
        expect(resolvedTreatment('.text-link:hover')['border-color']).toBe(THEME_COLORS.primary);
        expect(resolvedTreatment('.project-link')).toMatchObject({
            'text-decoration-line': 'underline', 'text-decoration-thickness': '2px',
            'text-underline-offset': '3px', 'text-decoration-color': 'rgba(255,99,99, 0.55)',
        });
        expect(resolvedTreatment('.project-link:hover')['text-decoration-color']).toBe(THEME_COLORS.primary);
    });

    it('preserves focus thickness and offsets for each shared treatment', () => {
        for (const selector of ['.highlight-band:focus-visible', '.project-link:focus-visible']) {
            expect(resolvedTreatment(selector)).toMatchObject({
                'outline-style': 'solid', 'outline-width': '1px', 'outline-offset': '2px',
                'outline-color': THEME_COLORS.ink,
            });
        }
        for (const selector of ['.text-link:focus-visible', '.focus-ring-wide:focus-visible']) {
            expect(resolvedTreatment(selector)).toMatchObject({
                'outline-width': '1px', 'outline-offset': '4px', 'outline-color': THEME_COLORS.ink,
            });
        }
        expect(resolvedTreatment('.focus-ring-strong:focus-visible')).toMatchObject({
            'outline-width': '2px', 'outline-offset': '4px', 'outline-color': THEME_COLORS.ink,
        });
    });

    it('keeps the raised note surface neutral rather than using the phrase accent', () => {
        expect(resolvedTreatment('.note-surface')).toMatchObject({
            'background-color': THEME_COLORS['paper-raised'],
            'border-color': 'rgba(28,25,23, 0.15)', 'border-radius': '5px',
            'box-shadow': '0 10px 28px rgba(28,25,23, 0.13)',
        });
    });
});
