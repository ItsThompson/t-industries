import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import rawMap from '../../../static/places-map.svg?raw';

const geography = new DOMParser().parseFromString(rawMap, 'image/svg+xml');

describe('shared map artwork', () => {
    it('preserves every coastline coordinate and polygon ring in the precomputed asset', () => {
        const coastline = geography.querySelector('#land')!;
        const path = coastline.getAttribute('d')!;
        expect(geography.querySelector('parsererror')).toBeNull();
        expect(createHash('sha256').update(path).digest('hex')).toBe('01d6b89105e9ee09df45f66bedd9c1c31cba8e0abca5299e697d2bf7d281b9b4');
        expect(path.match(/M/g)).toHaveLength(128);
        expect(path.match(/Z/g)).toHaveLength(128);
        expect(path.match(/[ML]/g)).toHaveLength(5143);
        expect(path).not.toMatch(/NaN|Infinity/);
        expect(coastline.getAttribute('fill-rule')).toBe('evenodd');
    });

    it('covers the complete equirectangular world with 30-degree grid lines', () => {
        expect(geography.documentElement.getAttribute('viewBox')).toBe('-180 -90 360 180');
        expect(geography.querySelector('#grid')?.getAttribute('d')).toBe('M-180,-90V90M-150,-90V90M-120,-90V90M-90,-90V90M-60,-90V90M-30,-90V90M0,-90V90M30,-90V90M60,-90V90M90,-90V90M120,-90V90M150,-90V90M180,-90V90M-180,-60H180M-180,-30H180M-180,0H180M-180,30H180M-180,60H180');
        for (const path of geography.querySelectorAll('path')) {
            expect(path.getAttribute('vector-effect')).toBe('non-scaling-stroke');
        }
    });
});
