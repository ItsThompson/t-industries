import type { Identity } from './types';
export const identity: Identity = {
	birthday: '2005-05-10',
	careerStartYear: 2019
};

export function calculateAge(): number {
	const birthday = new Date(identity.birthday);
	const now = new Date();
	const diffMs = now.getTime() - birthday.getTime();
	const msInADay = 86400000;
	const diffDays = diffMs / msInADay;

	return Math.floor(diffDays / 365.25);
}

export function yearsOfExperience(): number {
	return new Date().getFullYear() - identity.careerStartYear;
}
