import { experiences, type Experience } from '$lib/experiences';
import { isMonthIso } from '$lib/iso-month';

export function chronologicalExperiences(source: readonly Experience[] = experiences): Experience[] {
  for (const experience of source) {
    if (!isMonthIso(experience.startMonthIso)) {
      throw new Error(`Invalid start month for "${experience.id}"`);
    }
  }
  return [...source].sort((left, right) => left.startMonthIso.localeCompare(right.startMonthIso));
}
