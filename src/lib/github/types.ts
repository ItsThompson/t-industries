export interface PrimaryLanguage {
	name: string;
	color: string;
}

export interface PinnedProject {
	name: string;
	description: string;
	githubUrl: string;
	homepageUrl: string;
	primaryLanguage: PrimaryLanguage | null;
}

export interface GraphQLResponse {
	data?: {
		user: {
			pinnedItems: {
				nodes: Array<{
					name: string;
					description: string | null;
					url: string;
					homepageUrl: string | null;
					primaryLanguage: { name: string; color: string } | null;
				}>;
			};
		};
	};
	errors?: Array<{ message: string }>;
}
