import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import MapDrawing from './MapDrawing.svelte';

vi.mock('$app/paths', () => ({ base: '/deployed' }));
afterEach(cleanup);

describe('shared map drawing', () => {
    it('uses the deployment base for both shared layers and preserves regional bounds', () => {
        const { container } = render(MapDrawing, { bounds: [-10, -55, 20, 8] });
        expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('-10 -55 20 8');
        expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        expect(container.querySelector('.graticule')?.getAttribute('href')).toBe('/deployed/places-map.svg#grid');
        expect(container.querySelector('.coastline')?.getAttribute('href')).toBe('/deployed/places-map.svg#land');
        expect(container.querySelector('path')).toBeNull();
    });
});
