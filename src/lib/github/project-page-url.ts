import type { PinnedProject } from './types';

export function projectPageUrl(project: PinnedProject): string {
	return project.homepageUrl || project.githubUrl;
}
