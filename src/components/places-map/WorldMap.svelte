<script lang="ts">
    import { onMount, tick } from 'svelte';
    import { CITIES } from '$lib/cities';
    import type { CityGroup, ClusterPopover, MapSize } from './types';
    import { clusterCities } from './cluster-cities';
    import { createClusterPopover } from './cluster-popover';
    import MapDrawing from './MapDrawing.svelte';

    export let selectedCityId: string | null;
    export let onSelect: (cityId: string) => void;

    let drawing: HTMLDivElement;
    let layer: HTMLDivElement;
    let groups: CityGroup[] = [];
    let popover: ClusterPopover | undefined;

    export function closePopover(): void {
        popover?.close(false);
    }

    onMount(() => {
        const host = drawing.closest<HTMLElement>('.places-page');
        if (!host) throw new Error('WorldMap requires a places page.');
        popover = createClusterPopover(host, onSelect);
        let previousSize: MapSize | null = null;
        let revision = 0;
        let destroyed = false;

        async function update(size: MapSize): Promise<void> {
            if (!Number.isFinite(size.width) || !Number.isFinite(size.height) || size.width <= 0 || size.height <= 0) return;
            if (previousSize?.width === size.width && previousSize.height === size.height) return;
            previousSize = size;
            const currentRevision = ++revision;
            const focused = document.activeElement;
            const focusedMarker = focused instanceof HTMLButtonElement && layer.contains(focused) ? focused : null;
            const focusedCityId = focusedMarker?.dataset.members?.split(' ')[0];
            groups = clusterCities(CITIES, size);
            await tick();
            if (destroyed || currentRevision !== revision) return;
            const markers = new Map([...layer.querySelectorAll<HTMLButtonElement>('[data-members]')]
                .map(marker => [marker.dataset.groupId!, marker]));
            popover?.reconcile(markers);
            if (focusedMarker && !focusedMarker.isConnected && focusedCityId) {
                for (const marker of markers.values()) {
                    if (marker.dataset.members?.split(' ').includes(focusedCityId)) {
                        marker.focus({ preventScroll: true });
                        break;
                    }
                }
            }
        }

        const observer = new ResizeObserver(entries => {
            const entry = entries.find(candidate => candidate.target === drawing);
            if (entry) void update({ width: entry.contentRect.width, height: entry.contentRect.height });
        });
        observer.observe(drawing);
        return () => {
            destroyed = true;
            observer.disconnect();
            popover?.destroy();
            popover = undefined;
        };
    });
</script>

<section class="world-map" aria-label="World map">
    <h2 class="inset-title">World map</h2>
    <div class="map-drawing" style:--map-ratio="360 / 180" bind:this={drawing}>
        <MapDrawing bounds={[-180, -90, 360, 180]} />
        <div class="pin-layer" bind:this={layer}>
            {#each groups as group (group.id)}
                {@const isCluster = group.cities.length > 1}
                {@const city = group.cities[0]}
                {@const selected = group.cities.some(member => member.id === selectedCityId)}
                <button type="button" class="map-pin {isCluster ? 'cluster-pin' : `pin-${city.id}`}"
                    data-group-id={group.id} data-members={group.cities.map(member => member.id).join(' ')}
                    data-cluster={isCluster ? group.id : undefined} data-city={isCluster ? undefined : city.id}
                    data-selected={String(selected)} style:left="{group.left}%" style:top="{group.top}%"
                    aria-label={isCluster ? `${group.cities.length} places: ${group.cities.map(member => member.name).join(', ')}` : `${city.name}, ${city.region}`}
                    popovertarget={isCluster ? 'places-cluster-popover' : undefined}
                    aria-haspopup={isCluster ? 'dialog' : undefined}
                    aria-controls={isCluster ? 'places-cluster-popover' : undefined}
                    aria-expanded={isCluster ? false : undefined} aria-pressed={isCluster ? undefined : selected}
                    on:click|preventDefault={(event) => isCluster ? popover?.toggle(group, event.currentTarget) : onSelect(city.id)}>
                    {#if isCluster}
                        <span class="cluster-count" aria-hidden="true">{group.cities.length}</span>
                    {:else}
                        <span class="pin-head" aria-hidden="true"></span>
                        <span class="pin-label" aria-hidden="true">{city.name}</span>
                    {/if}
                </button>
            {/each}
        </div>
    </div>
</section>
