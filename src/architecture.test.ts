import { describe, expect, it } from 'vitest';

const sources = import.meta.glob<string>(['/src/components/**/*.{svelte,ts}', '/src/lib/**/*.ts'], {
    query: '?raw', import: 'default', eager: true,
});
const production = Object.entries(sources).filter(([path]) =>
    !path.endsWith('.test.ts') && !path.includes('/__mocks__/') && !path.includes('/__tests__/'));

function unitFor(path: string): string {
    const root = path.startsWith('/src/components/') ? '/src/components/' : '/src/lib/';
    const segments = path.slice(root.length).split('/');
    const depth = ['terminal', 'server'].includes(segments[0]) ? 2 : 1;
    return root + segments.slice(0, depth).join('/');
}

function resolveImport(importer: string, target: string): string {
    if (target.startsWith('$lib/')) return '/src/lib/' + target.slice(5);
    if (!target.startsWith('.')) return target;
    const segments = importer.split('/').slice(0, -1);
    for (const segment of target.split('/')) {
        if (segment === '..') segments.pop();
        else if (segment !== '.') segments.push(segment);
    }
    return segments.join('/');
}

describe('feature ownership', () => {
    it('organizes each production unit behind a public barrel', () => {
        for (const [path] of production) {
            if (path === '/src/lib/theme.ts') continue;
            expect(path, `${path} must belong to a feature folder`).not.toMatch(/^\/src\/(components|lib)\/[^/]+\.(ts|svelte)$/);
            expect(sources, `${unitFor(path)} requires a public API`).toHaveProperty(`${unitFor(path)}/index.ts`);
            expect(path).not.toContain('/components/canvas/');
            expect(path).not.toContain('/components/shared/');
            expect(path).not.toContain('/components/features/');
        }
    });

    it('keeps lasting implementation independent of terminal and server implementation', () => {
        for (const [path, source] of production) {
            if (path.includes('/terminal/') || path.includes('/server/')) continue;
            for (const match of source.matchAll(/(?:from\s*|import\s*(?:\(\s*)?)['"]([^'"]+)['"]/g)) {
                const target = resolveImport(path, match[1]);
                expect(target, `${path} imports ${target}`).not.toMatch(/\/src\/(components|lib)\/(terminal|server)(\/|$)/);
            }
            expect(source, `${path} must inject presentation instead of page modes`).not.toMatch(/\bPageMode\b|\b(?:ACTIONS|TRIGGER|CARD)_BY_MODE\b|\bexport\s+let\s+mode\b|\bmode\s*===?\s*['"](?:terminal|canvas)['"]/);
        }
    });

    it('uses feature barrels across ownership boundaries and siblings within a unit', () => {
        for (const [path, source] of production) {
            for (const match of source.matchAll(/(?:from\s*|import\s*(?:\(\s*)?)['"]([^'"]+)['"]/g)) {
                const target = resolveImport(path, match[1]);
                if (!target.startsWith('/src/') || target === '/src/lib/theme') continue;
                const unit = unitFor(target);
                if (unit === unitFor(path)) {
                    expect(target, `${path} must import siblings directly`).not.toMatch(/\/index(?:\.ts)?$/);
                    continue;
                }
                expect([unit, `${unit}/index`, `${unit}/index.ts`], `${path} bypasses ${unit}'s public API`).toContain(target);
            }
        }
    });

    it('keeps Svelte components within 300 lines', () => {
        for (const [path, source] of production) {
            if (path.endsWith('.svelte')) expect(source.trimEnd().split('\n').length, path).toBeLessThanOrEqual(300);
        }
    });
});
