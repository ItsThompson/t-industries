import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { NameToggle } from '.';

afterEach(cleanup);

describe('NameToggle', () => {
    it('shows a decorative arrow and click hint without changing the button name', () => {
        const view = render(NameToggle, { props: { pressed: false, onToggle: vi.fn() } });
        const button = view.getByRole('button', { name: 'Thompson Tong' });
        const hint = view.getByText('click me').closest('[aria-hidden="true"]');
        expect(button.getAttribute('aria-pressed')).toBe('false');
        expect(hint).not.toBeNull();
        const arrow = hint?.querySelector('img');
        expect(arrow?.getAttribute('src')).toBe('/name-hint-arrow.svg');
        expect(arrow?.getAttribute('alt')).toBe('');
        expect(view.container.querySelectorAll('button')).toHaveLength(1);
    });

    it('dismisses the hint on activation and keeps it dismissed when drawings hide again', async () => {
        const onToggle = vi.fn();
        const view = render(NameToggle, { props: { pressed: false, onToggle } });
        const button = view.getByRole('button', { name: 'Thompson Tong' });
        await fireEvent.click(button);
        expect(onToggle).toHaveBeenCalledOnce();
        expect(view.queryByText('click me')).toBeNull();
        expect(view.container.querySelector('img')).toBeNull();

        await view.rerender({ pressed: true });
        expect(button.getAttribute('aria-pressed')).toBe('true');
        await fireEvent.click(button);
        await view.rerender({ pressed: false });
        expect(onToggle).toHaveBeenCalledTimes(2);
        expect(button.getAttribute('aria-pressed')).toBe('false');
        expect(view.queryByText('click me')).toBeNull();
    });
});
