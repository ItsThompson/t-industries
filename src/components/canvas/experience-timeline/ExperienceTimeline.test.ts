import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { experiences } from '$lib/experiences';
import ExperienceTimeline from './ExperienceTimeline.svelte';

afterEach(cleanup);

describe('illustrated experience timeline', () => {
  it('starts with five closed covers in chronological order and hidden complete descriptions', () => {
    const view = render(ExperienceTimeline);
    expect(Array.from(view.container.querySelectorAll('h2')).map((heading) => heading.textContent))
      .toEqual(expect.arrayContaining(experiences.map((role) => expect.stringContaining(role.company))));
    expect(Array.from(view.container.querySelectorAll('li')).map((item) => item.dataset.id))
      .toEqual(['coding-for-all', 'coding-for-good', 'msd', 'criisp', 'amazon']);
    for (const role of experiences) {
      const toggle = view.getByRole('button', { name: new RegExp(role.company.replace(/[()]/g, '\\$&')) });
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      const region = document.getElementById(toggle.getAttribute('aria-controls')!);
      expect(region?.hidden).toBe(true);
      expect(region?.textContent).toContain(role.description);
      expect(view.container.querySelector(`[data-id="${role.id}"] [data-illustration]`)?.getAttribute('aria-hidden')).toBe('true');
    }
    expect(view.getByRole('region', { name: 'Experience timeline' })).toBeTruthy();
  });

  it('does not open on hover or focus, and opens several cards independently on activation', async () => {
    const view = render(ExperienceTimeline);
    const covers = view.container.querySelectorAll<HTMLButtonElement>('.cover');
    await fireEvent.mouseEnter(covers[0]);
    covers[0].focus();
    expect(covers[0].getAttribute('aria-expanded')).toBe('false');
    await fireEvent.click(covers[0]);
    await fireEvent.click(covers[1]);
    expect(covers[0].getAttribute('aria-expanded')).toBe('true');
    expect(covers[1].getAttribute('aria-expanded')).toBe('true');
    await fireEvent.click(covers[0]);
    expect(covers[0].getAttribute('aria-expanded')).toBe('false');
    expect(covers[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps text clicks inert and returns focus when the heading hides the focused description', async () => {
    const view = render(ExperienceTimeline);
    const toggle = view.container.querySelector<HTMLButtonElement>('.cover')!;
    await fireEvent.click(toggle);
    const description = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    await fireEvent.click(description.querySelector('p')!);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.contains(description)).toBe(false);
    description.focus();
    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('resets local disclosure and the native scroller through its public reset action', async () => {
    const view = render(ExperienceTimeline);
    await fireEvent.click(view.container.querySelector('.cover')!);
    const scroller = view.getByRole('region', { name: 'Experience timeline' });
    scroller.scrollLeft = 750;
    view.component.reset();
    await Promise.resolve();
    expect(scroller.scrollLeft).toBe(0);
    expect(view.container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(0);
  });
});
