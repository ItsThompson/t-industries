<script lang="ts">
    import { base } from '$app/paths';
    import { CANVAS_PATH } from '$lib/routes';
    import { CITIES, CITY_COUNT, continentCount } from '$lib/cities';
    import WorldMap from './WorldMap.svelte';
    import RegionalMap from './RegionalMap.svelte';
    import CityIndex from './CityIndex.svelte';
    import './places.css';

    let selectedCityId: string | null = null;
    let world: WorldMap;
    $: selectedCity = CITIES.find(city => city.id === selectedCityId);
    const europe = CITIES.filter(city => city.continent === 'Europe');
    const eastAsia = CITIES.filter(city => ['hong-kong', 'taipei', 'chengdu', 'shanghai'].includes(city.id));

    function selectCity(cityId: string): void {
        world.closePopover();
        selectedCityId = cityId;
    }
</script>

<main id="places" class="places-page relative font-outfit text-canvas-ink">
    <header class="page-header">
        <a class="back-link" href="{base}{CANVAS_PATH}">← Back to home</a>
        <div class="page-title-row">
            <h1>Places I’ve Called Home</h1>
            <div class="place-count">
                <span><strong>{CITY_COUNT}</strong> cities</span>
                <span><strong>{continentCount()}</strong> continents</span>
            </div>
        </div>
    </header>
    <div class="geography">
        <div class="map-composition">
            <div class="map-board">
                <WorldMap bind:this={world} {selectedCityId} onSelect={selectCity} />
            </div>
            <div class="regional-row">
                <RegionalMap title="United Kingdom" className="europe" bounds={[-10, -55, 20, 8]}
                    cities={europe} {selectedCityId} onSelect={selectCity} />
                <RegionalMap title="East Asia" className="east-asia" bounds={[92, -38, 42.5, 17]}
                    cities={eastAsia} {selectedCityId} onSelect={selectCity} />
            </div>
        </div>
    </div>
    <CityIndex {selectedCityId} onSelect={selectCity} />
    <footer class="page-footer">
        <div class="selection" role="status" aria-live="polite">{#if selectedCity}<span class="selection-dot" aria-hidden="true"></span>
                <strong>{selectedCity.name}</strong>
                <span>{selectedCity.region}</span>
                <span class="coordinates">{Math.abs(selectedCity.latitude).toFixed(2)}°{selectedCity.latitude >= 0 ? 'N' : 'S'} &nbsp; {Math.abs(selectedCity.longitude).toFixed(2)}°{selectedCity.longitude >= 0 ? 'E' : 'W'}</span>{/if}</div>
    </footer>
</main>
