import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ExperiencePage from './+page.svelte';
import { resetAfterNavigate, triggerAfterNavigate } from '$lib/__mocks__/app-navigation';
import { resetPageRoute, setPageRoute } from '$lib/__mocks__/app-stores';

beforeEach(() => {
  setPageRoute('/(canvas)/experience');
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); resetAfterNavigate(); resetPageRoute(); vi.restoreAllMocks(); });

describe('canvas experience route', () => {
  it('has one heading, canonical metadata, and a real link back to the canvas', () => {
    const view = render(ExperiencePage);
    expect(view.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(view.getByRole('link', { name: '← Back to the canvas' }).getAttribute('href')).toBe('/');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://thompsontong.com/experience');
    expect(document.title).toContain('Experience');
  });

  it('keeps the page free of explanatory copy about the timeline mechanics', () => {
    const view = render(ExperiencePage);
    expect(view.queryByText('Click a cover to unfold. Scroll to follow the story.')).toBeNull();
    expect(view.queryByText('2021 → 2026 · Positions show sequence, not duration.')).toBeNull();
    expect(view.queryByText('Independent cards · Native scrolling · No saved state')).toBeNull();
    expect(view.container.querySelector('footer')).toBeNull();
    expect(view.container.querySelector('header p')).toBeNull();
    expect(view.getByRole('region', { name: 'Experience timeline' }).hasAttribute('aria-describedby')).toBe(false);
  });

  it('resets a persisted document restoration and removes its listener on teardown', async () => {
    const view = render(ExperiencePage);
    await fireEvent.click(view.container.querySelector('.cover')!);
    const scroller = view.getByRole('region', { name: 'Experience timeline' });
    scroller.scrollLeft = 800;
    await fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }));
    expect(scroller.scrollLeft).toBe(0);
    expect(view.container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(0);
    view.unmount();
    vi.mocked(window.scrollTo).mockClear();
    await fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('resets disclosure and both scrolling directions after route entry', async () => {
    const view = render(ExperiencePage);
    await fireEvent.click(view.container.querySelector('.cover')!);
    const scroller = view.getByRole('region', { name: 'Experience timeline' });
    scroller.scrollLeft = 900;
    triggerAfterNavigate();
    await waitFor(() => expect(view.container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(0));
    expect(scroller.scrollLeft).toBe(0);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
