<script lang="ts">
    import { base } from '$app/paths';
    import type { MapBounds } from './types';

    export let bounds: MapBounds;
</script>

<svg viewBox={bounds.join(' ')} aria-hidden="true" preserveAspectRatio="none">
    <use class="graticule" href="{base}/places-map.svg#grid" />
    <use class="coastline" href="{base}/places-map.svg#land" />
</svg>
