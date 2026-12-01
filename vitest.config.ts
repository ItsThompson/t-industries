import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'path';

export default defineConfig({
	plugins: [
		svelte({ hot: false })
	],
	resolve: {
		conditions: ['browser'],
		alias: {
			$lib: path.resolve(__dirname, 'src/lib'),
			'$env/static/private': path.resolve(__dirname, 'src/lib/__mocks__/env-static-private.ts'),
			'$app/stores': path.resolve(__dirname, 'src/lib/__mocks__/app-stores.ts'),
			'$app/paths': path.resolve(__dirname, 'src/lib/__mocks__/app-paths.ts'),
			'$app/navigation': path.resolve(__dirname, 'src/lib/__mocks__/app-navigation.ts')
		}
	},
	test: {
		environment: 'jsdom',
		// Vitest returns an empty string for CSS imports unless the file is listed here.
		css: { include: [/terminal\.css/, /lib\/styles\/.*\.css/] },
		include: ['src/**/*.test.ts']
	}
});
