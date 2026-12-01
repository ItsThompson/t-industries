import { describe, expect, it } from 'vitest';
import { CITIES, type City } from '$lib/cities';
import { clusterCities } from './cluster-cities';

const cityAt = (id: string, longitude: number, latitude = 0): City => ({ ...CITIES[0], id, longitude, latitude });

describe('city grouping', () => {
    it('places nearby cities at their mean projected position', () => {
        const cities = CITIES.filter(city => city.continent === 'Europe');
        const groups = clusterCities(cities, { width: 1094, height: 547 });
        expect(groups).toHaveLength(1);
        expect(groups[0].cities).toEqual(cities);
        expect(groups[0].id).toBe('bath|swansea');
        expect(groups[0].left).toBeCloseTo(((cities[0].longitude + cities[1].longitude) / 2 + 180) / 360 * 100, 10);
        expect(groups[0].top).toBeCloseTo((90 - (cities[0].latitude + cities[1].latitude) / 2) / 180 * 100, 10);
    });

    it('includes connected chains whose endpoints exceed the threshold', () => {
        const cities = CITIES.filter(city => ['hong-kong', 'taipei', 'shanghai'].includes(city.id));
        const groups = clusterCities(cities, { width: 1094, height: 547 });
        expect(groups).toHaveLength(1);
        expect(groups[0].cities.map(city => city.id).sort()).toEqual(['hong-kong', 'shanghai', 'taipei']);
        expect(clusterCities([cityAt('one', 0), cityAt('two', 28), cityAt('three', 56)], { width: 360, height: 180 })).toHaveLength(1);
    });

    it('includes the threshold and separates points beyond it on either axis', () => {
        const first = cityAt('first', 0);
        expect(clusterCities([first, cityAt('boundary', 28)], { width: 360, height: 180 })).toHaveLength(1);
        expect(clusterCities([first, cityAt('beyond', 28.001)], { width: 360, height: 180 })).toHaveLength(2);
        expect(clusterCities([first, cityAt('vertical', 0, 28)], { width: 360, height: 180 })).toHaveLength(1);
        expect(clusterCities([first, cityAt('vertical', 0, 28.001)], { width: 360, height: 180 })).toHaveLength(2);
    });

    it('regroups at rendered sizes without losing or duplicating cities or mutating input', () => {
        const original = structuredClone(CITIES);
        const desktop = clusterCities(CITIES, { width: 1094, height: 547 });
        const mobile = clusterCities(CITIES, { width: 328, height: 164 });
        expect(desktop).toHaveLength(5);
        expect(mobile).toHaveLength(3);
        expect(desktop.map(group => group.cities.length).sort()).toEqual([1, 1, 1, 2, 3]);
        expect(mobile.map(group => group.cities.length).sort()).toEqual([1, 2, 5]);
        for (const groups of [desktop, mobile]) {
            expect(groups.flatMap(group => group.cities.map(city => city.id)).sort()).toEqual(CITIES.map(city => city.id).sort());
        }
        expect(CITIES).toEqual(original);
    });

    it('keeps identities stable when input order changes', () => {
        const size = { width: 1094, height: 547 };
        expect(clusterCities(CITIES, size).map(group => group.id).sort()).toEqual(
            clusterCities([...CITIES].reverse(), size).map(group => group.id).sort(),
        );
    });

    it('preserves empty inputs and coincident points', () => {
        const size = { width: 360, height: 180 };
        expect(clusterCities([], size)).toEqual([]);
        const groups = clusterCities([cityAt('one', 0), cityAt('two', 0)], size, 0);
        expect(groups).toHaveLength(1);
        expect(groups[0]).toMatchObject({ left: 50, top: 50 });
    });

    it('rejects unavailable dimensions and invalid thresholds instead of inventing positions', () => {
        for (const size of [{ width: 0, height: 10 }, { width: 10, height: 0 }, { width: NaN, height: 10 }, { width: Infinity, height: 10 }]) {
            expect(() => clusterCities(CITIES, size)).toThrow(RangeError);
        }
        for (const threshold of [-1, NaN, Infinity]) {
            expect(() => clusterCities(CITIES, { width: 360, height: 180 }, threshold)).toThrow(RangeError);
        }
    });
});
