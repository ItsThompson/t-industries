export interface PinnedProject {
	name: string;
	githubUrl: string;
	homepageUrl: string;
}

export interface GraphQLResponse {
	data?: {
		user: {
			pinnedItems: {
				nodes: Array<{
					name: string;
					url: string;
					homepageUrl: string | null;
				}>;
			};
		};
	};
	errors?: Array<{ message: string }>;
}
