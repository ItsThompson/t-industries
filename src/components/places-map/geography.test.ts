import { describe, expect, it } from 'vitest';
import rawLand from './land.geojson?raw';
import { GRID_PATH, LAND_PATH } from './geography';
import type { LandGeography } from './types';

const geography: LandGeography = JSON.parse(rawLand);

describe('local map geometry', () => {
    it('preserves every polygon ring and projects longitude and latitude without a network dependency', () => {
        const rings = geography.features.flatMap(feature => {
            const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
            return polygons.flat();
        });
        expect(LAND_PATH.match(/M/g)).toHaveLength(rings.length);
        expect(LAND_PATH.match(/Z/g)).toHaveLength(rings.length);
        expect(LAND_PATH.match(/[ML]/g)).toHaveLength(rings.reduce((count, ring) => count + ring.length, 0));
        for (const ring of rings) {
            const [longitude, latitude] = ring[0];
            expect(LAND_PATH).toContain(`M${longitude.toFixed(3)},${(-latitude).toFixed(3)}`);
        }
        expect(LAND_PATH).not.toMatch(/NaN|Infinity/);
    });

    it('covers the complete equirectangular world with 30-degree grid lines', () => {
        expect(GRID_PATH).toBe('M-180,-90V90M-150,-90V90M-120,-90V90M-90,-90V90M-60,-90V90M-30,-90V90M0,-90V90M30,-90V90M60,-90V90M90,-90V90M120,-90V90M150,-90V90M180,-90V90M-180,-60H180M-180,-30H180M-180,0H180M-180,30H180M-180,60H180');
    });
});
