import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import WorkEntry from './WorkEntry.svelte';
import { highlights } from '$lib/experiences';
import { hexToRgbTriplet } from '$lib/canvas';

const EXPERIENCE = highlights()[0];

describe('WorkEntry', () => {
  it('names the company in the entry heading', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });
    const heading = container.querySelector('h3');

    expect(heading?.textContent).toBe(EXPERIENCE.company);
  });

  it('reads the role and the dates on one line', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.textContent).toContain(EXPERIENCE.role);
    expect(container.textContent).toContain(
      'Sep 2025 to Sep 2026',
    );
  });

  it('formats changed ISO months when the entry receives new props', async () => {
    const view = render(WorkEntry, { props: { experience: EXPERIENCE } });
    await view.rerender({ experience: { ...EXPERIENCE, startMonthIso: '2030-01', endMonthIso: '2031-02' } });
    expect(view.container.textContent).toContain('Jan 2030 to Feb 2031');
    expect(view.container.textContent).not.toContain('Sep 2025 to Sep 2026');
  });

  it('renders the highlight line the canvas promises', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.textContent).toContain(EXPERIENCE.highlightSummary);
  });

  it('carries the shared anchor id, so the bio can jump to it', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.querySelector('article')?.id).toBe(
      `experience-${EXPERIENCE.id}`,
    );
  });

  it('leaves room above the entry, so a hash jump does not hide the heading', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.querySelector('article')?.className).toContain('scroll-mt-24');
  });

  it('carries its own accent, so the landing marker matches the entry', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });
    const article = container.querySelector('article') as HTMLElement;

    expect(article.style.getPropertyValue('--band')).toBe(
      hexToRgbTriplet(EXPERIENCE.accent),
    );
  });

  it('reveals the accent line only when marked, replacing the :target rule', () => {
    const hidden = render(WorkEntry, { props: { experience: EXPERIENCE } });
    expect(hidden.container.querySelector('article')?.className).not.toContain('marked');

    const marked = render(WorkEntry, { props: { experience: EXPERIENCE, marked: true } });
    expect(marked.container.querySelector('article')?.className).toContain('marked');
  });

  it('takes programmatic focus, so a keyboard jump can land on it', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.querySelector('article')?.getAttribute('tabindex')).toBe('-1');
  });

  it('keeps the ink colors from the page rather than a fixed color', () => {
    const { container } = render(WorkEntry, { props: { experience: EXPERIENCE } });

    expect(container.querySelector('.text-canvas-muted')).toBeTruthy();
    expect(container.innerHTML).not.toContain('text-white');
  });
});
