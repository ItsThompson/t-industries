import { describe, it, expect } from 'vitest';
import { experienceAnchorId, experiences, highlights } from '.';

describe('experiences', () => {
	it('keeps only canonical ISO months on experience records', () => {
		expect(experiences.map(({ id, startMonthIso, endMonthIso }) => [id, startMonthIso, endMonthIso])).toEqual([
			['amazon', '2025-09', '2026-09'],
			['criisp', '2024-08', '2025-09'],
			['msd', '2024-06', '2024-07'],
			['coding-for-all', '2021-09', '2023-12'],
			['coding-for-good', '2021-12', '2023-02']
		]);
		for (const experience of experiences) {
			expect(experience).not.toHaveProperty('startDate');
			expect(experience).not.toHaveProperty('endDate');
		}
	});

	it('contains exactly 5 entries', () => {
		expect(experiences).toHaveLength(5);
	});

	it('each entry has all required fields', () => {
		type TextField =
			| 'id'
			| 'company'
			| 'role'
			| 'startMonthIso'
			| 'endMonthIso'
			| 'description'
			| 'accent';

		const requiredKeys: TextField[] = [
			'id',
			'company',
			'role',
			'startMonthIso',
			'endMonthIso',
			'description',
			'accent'
		];

		experiences.forEach((entry) => {
			requiredKeys.forEach((key) => {
				expect(entry[key]).toBeDefined();
				expect(entry[key].length).toBeGreaterThan(0);
			});
		});
	});

	it('entries are in reverse-chronological order by end date', () => {
		const endMonths = experiences.map((experience) => experience.endMonthIso);
		expect(endMonths).toEqual([...endMonths].sort().reverse());
	});

	it('first entry is the most recent Amazon (Veeqo) role', () => {
		expect(experiences[0].company).toBe('Amazon (Veeqo)');
		expect(experiences[0].role).toBe('Software Engineer');
		expect(experiences[0].endMonthIso).toBe('2026-09');
	});

	it('last entry is Coding For Good as the earliest role', () => {
		expect(experiences[experiences.length - 1].company).toBe('Coding For Good');
	});

	it('gives every entry a unique id, so a deep link can name exactly one entry', () => {
		const ids = experiences.map((entry) => entry.id);
		expect(new Set(ids).size).toBe(experiences.length);
	});

	it('builds anchor ids that cannot collide with another entry', () => {
		const anchors = experiences.map((entry) => experienceAnchorId(entry.id));
		expect(new Set(anchors).size).toBe(experiences.length);
		expect(anchors).toContain('experience-amazon');
	});

	it('gives every entry an accent color the highlight can render', () => {
		experiences.forEach((entry) => {
			expect(entry.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
		});
	});
});

describe('highlights', () => {
	it('lists at least one entry, so the home work section is never empty', () => {
		expect(highlights().length).toBeGreaterThan(0);
	});

	it('gives every highlighted entry a summary line to show', () => {
		highlights().forEach((entry) => {
			expect(entry.highlightSummary?.trim().length ?? 0).toBeGreaterThan(0);
		});
	});

	it('keeps the timeline order of the full list', () => {
		const highlighted = highlights();
		const positions = highlighted.map((entry) => experiences.indexOf(entry));

		expect(positions).toEqual([...positions].sort((a, b) => a - b));
	});

	it('leaves the entries the home page does not list out of the result', () => {
		const highlighted = highlights().map((entry) => entry.id);

		experiences
			.filter((entry) => !entry.highlight)
			.forEach((entry) => expect(highlighted).not.toContain(entry.id));
	});

	it('lists the three roles the page claims', () => {
		expect(highlights().map((entry) => entry.id)).toEqual(['amazon', 'criisp', 'msd']);
	});
});
