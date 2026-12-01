import type { City } from '$lib/cities';
import type { CityGroup, MapSize } from './types';

export const CLUSTER_DISTANCE_IN_CSS_PIXELS = 28;

export function clusterCities(
    cities: City[], size: MapSize, thresholdInCssPixels = CLUSTER_DISTANCE_IN_CSS_PIXELS,
): CityGroup[] {
    if (!Number.isFinite(size.width) || !Number.isFinite(size.height) || size.width <= 0 || size.height <= 0) {
        throw new RangeError('Map dimensions must be positive, finite CSS pixel values.');
    }
    if (!Number.isFinite(thresholdInCssPixels) || thresholdInCssPixels < 0) {
        throw new RangeError('Cluster distance must be a nonnegative, finite CSS pixel value.');
    }
    const remaining = new Set(cities);
    const groups: CityGroup[] = [];
    for (const seed of remaining) {
        const members = [seed];
        remaining.delete(seed);
        for (const member of members) {
            for (const candidate of remaining) {
                const distance = Math.hypot(
                    (member.longitude - candidate.longitude) / 360 * size.width,
                    (member.latitude - candidate.latitude) / 180 * size.height,
                );
                if (distance <= thresholdInCssPixels) {
                    members.push(candidate);
                    remaining.delete(candidate);
                }
            }
        }
        const sum = members.reduce((total, city) => ({
            longitude: total.longitude + city.longitude, latitude: total.latitude + city.latitude,
        }), { longitude: 0, latitude: 0 });
        groups.push({
            id: members.map(city => city.id).sort().join('|'),
            cities: members,
            left: (sum.longitude / members.length + 180) / 360 * 100,
            top: (90 - sum.latitude / members.length) / 180 * 100,
        });
    }
    return groups;
}
