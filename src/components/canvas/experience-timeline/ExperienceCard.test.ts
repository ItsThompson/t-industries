import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { experiences } from '$lib/experiences';
import { illustrationFor } from '$lib/experience-timeline';
import { formatMonthIso } from '$lib/iso-month';
import ExperienceCard from './ExperienceCard.svelte';

afterEach(cleanup);

describe('experience card', () => {
  it('adds a decorative role sketch without changing the cover or interior controls', async () => {
    const experience = experiences[0];
    const view = render(ExperienceCard, { props: { experience, index: 0 } });
    const cover = view.container.querySelector<HTMLButtonElement>('.cover')!;
    const sketch = view.container.querySelector('[data-doodle]');
    expect(sketch?.getAttribute('aria-hidden')).toBe('true');
    expect(sketch?.getAttribute('data-doodle')).toBe('parcel');
    expect(cover.contains(sketch)).toBe(false);
    await fireEvent.mouseEnter(cover);
    expect(cover.getAttribute('aria-expanded')).toBe('false');
    await fireEvent.click(cover);
    expect(view.container.querySelector('[data-doodle]')).toBe(sketch);
    expect(view.getAllByRole('button')).toHaveLength(1);
    expect(cover.querySelector('img')).toBeNull();
    expect(view.container.querySelector('.flap p')?.textContent).toBe(experience.description);
  });

  it('formats dates at render time and updates them when ISO months change', async () => {
    const view = render(ExperienceCard, { props: { experience: experiences[0], index: 0 } });
    expect(view.container.querySelector('.dates')?.textContent).toBe('Sep 2025 to Sep 2026');
    await view.rerender({ experience: { ...experiences[0], startMonthIso: '2030-01', endMonthIso: '2031-02' } });
    expect(view.container.querySelector('.dates')?.textContent).toBe('Jan 2030 to Feb 2031');
  });

  it('uses only the heading toggle, without chapter labels or expanded close controls', async () => {
    const view = render(ExperienceCard, { props: { experience: experiences[0], index: 0 } });
    const cover = view.container.querySelector<HTMLButtonElement>('.cover')!;
    expect(cover.textContent).toContain('+');
    await fireEvent.click(cover);
    expect(view.getAllByRole('button')).toHaveLength(1);
    expect(view.container.textContent).not.toContain('Chapter');
    expect(view.container.textContent).not.toContain('Inside');
    expect(view.container.textContent).not.toContain('×');
    expect(view.container.textContent).not.toContain('Close');
    expect(cover.getAttribute('aria-expanded')).toBe('true');
    await fireEvent.click(cover);
    expect(cover.getAttribute('aria-expanded')).toBe('false');
    expect(cover.textContent).toContain('+');
  });

  it.each(experiences)('changes $company from an illustrated cover to a text-only interior', async (experience) => {
    const view = render(ExperienceCard, { props: { experience, index: 0 } });
    const cover = view.container.querySelector<HTMLButtonElement>('.cover')!;
    const name = cover.textContent;
    expect(cover.querySelector('img')?.getAttribute('src')).toBe(`/experience-art/illustrations/${illustrationFor(experience.id).kind}.svg`);
    await fireEvent.click(cover);
    expect(cover.querySelector('.icon, img')).toBeNull();
    expect(cover.textContent).toContain(experience.company);
    expect(cover.textContent).toContain(experience.role);
    expect(cover.textContent).toContain(`${formatMonthIso(experience.startMonthIso)} to ${formatMonthIso(experience.endMonthIso)}`);
    expect(view.container.querySelector('.flap p')?.textContent).toBe(experience.description);
    await fireEvent.click(cover);
    expect(cover.querySelector('img')?.getAttribute('src')).toBe(`/experience-art/illustrations/${illustrationFor(experience.id).kind}.svg`);
    expect(cover.textContent).toBe(name);
  });

  it.each(experiences)('retains the complete facts and raw accent for $company', async (experience) => {
    const view = render(ExperienceCard, { props: { experience, index: 0 } });
    const cover = view.container.querySelector<HTMLButtonElement>('.cover')!;
    expect(cover.textContent).toContain(experience.company);
    expect(cover.textContent).toContain(experience.role);
    expect(cover.textContent).toContain(`${formatMonthIso(experience.startMonthIso)} to ${formatMonthIso(experience.endMonthIso)}`);
    expect(view.container.querySelector<HTMLElement>('li')?.style.getPropertyValue('--accent')).toBe(experience.accent);
    const region = document.getElementById(cover.getAttribute('aria-controls')!)!;
    expect(region.hidden).toBe(true);
    await fireEvent.click(cover);
    expect(region.hidden).toBe(false);
    expect(region.querySelector('p')?.textContent).toBe(experience.description);
    expect(region.tabIndex).toBe(0);
    await fireEvent.click(cover);
    expect(region.hidden).toBe(true);
  });
});
