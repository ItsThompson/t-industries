import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { ETHOS_ITEMS, ethosAnchorId } from '$lib/ethos';
import EthosSheet from './EthosSheet.svelte';
import { ETHOS_APPEARANCE } from './appearance';

vi.mock('$app/paths', () => ({ base: '/portfolio' }));
afterEach(cleanup);

describe('EthosSheet', () => {
    it.each(ETHOS_ITEMS)('renders $title as a named article with its own base-aware title link and decorative art', item => {
        const { getByRole, container } = render(EthosSheet, { item, selected: false });
        const article = getByRole('article', { name: item.title });
        expect(article.id).toBe(ethosAnchorId(item.id));
        expect(getByRole('link', { name: item.title }).getAttribute('href')).toBe(`/portfolio/ethos?highlight=${item.id}`);
        expect(getByRole('link', { name: item.title }).hasAttribute('data-sveltekit-noscroll')).toBe(true);
        expect(container.querySelector('img')?.getAttribute('src')).toBe(`/portfolio/ethos-art/${ETHOS_APPEARANCE[item.id].illustration}.svg`);
        expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
        expect(container.querySelector('img')?.getAttribute('draggable')).toBe('false');
        expect(article.textContent).toContain(item.description);
        expect(article.textContent).toContain(item.walkingTheWalk);
        expect(container.querySelectorAll('h2')).toHaveLength(1);
        expect(container.querySelector('h3')?.textContent).toBe('In practice');
    });

    it('exposes selected state without button semantics or a decorative outline', async () => {
        const item = ETHOS_ITEMS[0];
        const { getByRole, component } = render(EthosSheet, { item, selected: false });
        const article = getByRole('article', { name: item.title });
        expect(article.getAttribute('data-selected')).toBe('false');
        expect(getByRole('link', { name: item.title }).hasAttribute('aria-current')).toBe(false);
        await component.$set({ selected: true });
        await fireEvent.focus(article);
        expect(article.getAttribute('data-selected')).toBe('true');
        expect(getByRole('link', { name: item.title }).getAttribute('aria-current')).toBe('true');
        expect(article.getAttribute('style')).toContain('--selected-paper: #E4EDDB');
        expect(article.getAttribute('style')).not.toContain('outline:');
        expect(getByRole('link', { name: item.title }).hasAttribute('aria-pressed')).toBe(false);
    });
});
