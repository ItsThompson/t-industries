import { loadPinnedProjects } from '$lib/server/pinned-projects';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	const projects = await loadPinnedProjects(fetch);

	return { projects };
};
