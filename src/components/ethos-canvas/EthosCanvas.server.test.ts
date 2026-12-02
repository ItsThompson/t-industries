// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createServer } from 'vite';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';
import { ETHOS_ITEMS, ethosAnchorId } from '$lib/ethos';

describe('canvas ethos server rendering', () => {
    it('renders all shared content without a browser, selected state or browser-side effects', async () => {
        expect(typeof window).toBe('undefined');
        const root = fileURLToPath(new URL('../../../', import.meta.url));
        const server = await createServer({
            root,
            configFile: false,
            plugins: [svelte({ configFile: false, preprocess: vitePreprocess() })],
            resolve: {
                alias: {
                    $lib: `${root}src/lib`,
                    '$app/stores': `${root}src/lib/__mocks__/app-stores.ts`,
                    '$app/paths': `${root}src/lib/__mocks__/app-paths.ts`,
                    '$app/navigation': `${root}src/lib/__mocks__/app-navigation.ts`
                }
            },
            server: { middlewareMode: true },
            optimizeDeps: { noDiscovery: true, include: [] }
        });
        try {
            const module = await server.ssrLoadModule('/src/components/ethos-canvas/EthosCanvas.svelte');
            const { html } = module.default.render();
            for (const item of ETHOS_ITEMS) {
                expect(html).toContain(ethosAnchorId(item.id));
                expect(html).toContain(item.title);
                expect(html).toContain(item.description);
                expect(html).toContain(item.walkingTheWalk);
            }
            expect(html.match(/<article\b/g)).toHaveLength(3);
            expect(html).not.toContain('data-selected="true"');
        } finally {
            await server.close();
        }
    });
});
