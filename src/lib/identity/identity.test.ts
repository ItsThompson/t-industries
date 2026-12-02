import { describe, it, expect, vi, afterEach } from 'vitest';
import { identity, calculateAge, yearsOfExperience } from '.';

describe('identity', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	describe('identity config', () => {
		it('has birthday set to 2005-05-10', () => {
			expect(identity.birthday).toBe('2005-05-10');
		});

		it('has careerStartYear set to 2019', () => {
			expect(identity.careerStartYear).toBe(2019);
		});
	});

	describe('calculateAge', () => {
		it('returns whole years for the biography', () => {
			vi.useFakeTimers();
			vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));

			expect(calculateAge()).toBe(21);
		});

		it('returns the whole year count after a birthday', () => {
			vi.useFakeTimers();
			vi.setSystemTime(new Date('2026-05-11T12:00:00Z'));

			const age = calculateAge();
			expect(age).toBe(21);
		});

		it('returns an integer between birthdays', () => {
			vi.useFakeTimers();
			vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));

			const age = calculateAge();
			expect(Number.isInteger(age)).toBe(true);
		});
	});

	describe('yearsOfExperience', () => {
		it('returns current year minus career start year', () => {
			vi.useFakeTimers();
			vi.setSystemTime(new Date('2026-05-11T12:00:00Z'));

			expect(yearsOfExperience()).toBe(7);
		});

		it('returns a positive integer', () => {
			const result = yearsOfExperience();
			expect(result).toBeGreaterThan(0);
			expect(Number.isInteger(result)).toBe(true);
		});
	});
});
