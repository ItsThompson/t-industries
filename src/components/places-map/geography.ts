import rawLand from './land.geojson?raw';
import type { LandGeography } from './types';

const geography: LandGeography = JSON.parse(rawLand);

export const LAND_PATH = geography.features.flatMap(feature => {
    const polygons = feature.geometry.type === 'Polygon'
        ? [feature.geometry.coordinates] : feature.geometry.coordinates;
    return polygons.map(polygon => polygon.map(ring => ring.map(
        ([longitude, latitude], index) => `${index ? 'L' : 'M'}${longitude.toFixed(3)},${(-latitude).toFixed(3)}`,
    ).join('') + 'Z').join(''));
}).join('');

export const GRID_PATH = [
    ...Array.from({ length: 13 }, (_, index) => `M${index * 30 - 180},-90V90`),
    ...Array.from({ length: 5 }, (_, index) => `M-180,${index * 30 - 60}H180`),
].join('');
