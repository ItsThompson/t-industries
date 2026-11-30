import { describe, expect, it } from 'vitest';
import { experiences } from '$lib/experiences';
import { chronologicalExperiences } from '../chronological-experiences';
import { illustrationFor } from '../illustration-for';

describe('chronological experiences', () => {
  it('orders every canonical role by start month without changing the source', () => {
    const original = [...experiences];
    const ordered = chronologicalExperiences();
    expect(ordered.map((role) => role.id)).toEqual(['coding-for-all', 'coding-for-good', 'msd', 'criisp', 'amazon']);
    expect(new Set(ordered).size).toBe(experiences.length);
    expect(new Set(ordered)).toEqual(new Set(experiences));
    expect(experiences).toEqual(original);
    for (const role of ordered) expect(role.startMonthIso).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it.each(['2021-00', '2021-13', 'Sep 2021', '2021-1'])('rejects invalid start month %s', (startMonthIso) => {
    expect(() => chronologicalExperiences([{ ...experiences[0], startMonthIso }])).toThrow('start month');
  });

  it('maps every canonical role to its intended drawing without replacing its accent', () => {
    const expected = new Map([
      ['coding-for-all', 'code'], ['coding-for-good', 'music-heart'],
      ['msd', 'pipeline'], ['criisp', 'research'], ['amazon', 'parcel']
    ]);
    expect(expected.size).toBe(experiences.length);
    for (const role of experiences) {
      expect(illustrationFor(role.id).kind).toBe(expected.get(role.id));
      expect(role.accent).toMatch(/^#[0-9A-F]{6}$/);
    }
    expect(() => illustrationFor('missing')).toThrow('Missing illustration');
  });
});
