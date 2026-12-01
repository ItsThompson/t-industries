<script lang="ts">
    import { CITIES, citiesByContinent, type Continent } from '$lib/cities';

    export let selectedCityId: string | null;
    export let onSelect: (cityId: string) => void;
    const order: Continent[] = ['North America', 'Europe', 'Asia'];
    const groups = citiesByContinent(CITIES).sort(
        (first, second) => order.indexOf(first.continent) - order.indexOf(second.continent),
    );
</script>

<aside class="places-index" aria-label="Cities grouped by continent">
    {#each groups as group (group.continent)}
        <section class="city-group">
            <h2>{group.continent}<span>{group.cities.length}</span></h2>
            <ul class="city-list">
                {#each group.cities as city (city.id)}
                    <li>
                        <button type="button" data-city={city.id} aria-pressed={city.id === selectedCityId}
                            on:click={() => onSelect(city.id)}>
                            <span class="city-dot" aria-hidden="true"></span>
                            <span>{city.name}</span>
                            <span class="city-region">{city.region}</span>
                        </button>
                    </li>
                {/each}
            </ul>
        </section>
    {/each}
</aside>
