import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { experiences } from '$lib/experiences';
import ExperienceCard from '../ExperienceCard.svelte';

afterEach(cleanup);

describe('terminal experience card', () => {
  it('formats canonical months for display and updates them with new props', async () => {
    const view = render(ExperienceCard, { props: { experience: experiences[0] } });
    expect(view.container.textContent).toContain('Sep 2025 - Sep 2026');
    await view.rerender({ experience: { ...experiences[0], startMonthIso: '2030-01', endMonthIso: '2031-02' } });
    expect(view.container.textContent).toContain('Jan 2030 - Feb 2031');
    expect(view.container.textContent).not.toContain('Sep 2025 - Sep 2026');
  });
});
