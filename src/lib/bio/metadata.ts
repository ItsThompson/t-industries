import { base } from '$app/paths';

import type { SocialLink } from './types';

export const BIO_NAME = 'Thompson Tong';
export const BIO_TITLE = 'Software Engineer + Student';

export const SOCIAL_LINKS: SocialLink[] = [
	{ href: 'https://github.com/ItsThompson', name: 'GitHub', markSrc: `${base}/github.svg` },
	{
		href: 'https://www.linkedin.com/in/thompsontong',
		name: 'LinkedIn',
		markSrc: `${base}/linkedin.svg`
	}
];
