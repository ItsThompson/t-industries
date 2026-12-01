<script lang="ts">
    import type { City } from '$lib/cities';

    export let city: City;
    export let left: number;
    export let top: number;
    export let selected: boolean;
    export let onSelect: (cityId: string) => void;
</script>

<button type="button" class="map-pin pin-{city.id}" data-city={city.id}
    style:left="{left}%" style:top="{top}%" aria-label="{city.name}, {city.region}"
    aria-pressed={selected} on:click={() => onSelect(city.id)}>
    <span class="pin-head" aria-hidden="true"></span>
    <span class="pin-label" aria-hidden="true">{city.name}</span>
</button>
