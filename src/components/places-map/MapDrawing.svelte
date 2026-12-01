<script lang="ts">
    import type { MapBounds } from './types';
    import { GRID_PATH, LAND_PATH } from './geography';

    export let bounds: MapBounds;
</script>

<svg viewBox={bounds.join(' ')} aria-hidden="true" preserveAspectRatio="none">
    <path class="graticule" d={GRID_PATH} />
    <path class="coastline" fill-rule="evenodd" d={LAND_PATH} />
</svg>
