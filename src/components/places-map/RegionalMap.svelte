<script lang="ts">
    import type { City } from '$lib/cities';
    import type { MapBounds } from './types';
    import MapDrawing from './MapDrawing.svelte';
    import CityPin from './CityPin.svelte';

    export let title: string;
    export let className: string;
    export let bounds: MapBounds;
    export let cities: City[];
    export let selectedCityId: string | null;
    export let onSelect: (cityId: string) => void;
</script>

<section class="regional-map {className}" aria-label={title}>
    <h2 class="inset-title">{title}</h2>
    <div class="map-drawing" style:--map-ratio="{bounds[2]} / {bounds[3]}">
        <MapDrawing {bounds} />
        <div class="pin-layer">
            {#each cities as city (city.id)}
                <CityPin {city} selected={city.id === selectedCityId} {onSelect}
                    left={(city.longitude - bounds[0]) / bounds[2] * 100}
                    top={(-city.latitude - bounds[1]) / bounds[3] * 100} />
            {/each}
        </div>
    </div>
</section>
