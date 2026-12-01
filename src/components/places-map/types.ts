import type { City } from '$lib/cities';

export interface MapSize {
    width: number;
    height: number;
}

export interface CityGroup {
    id: string;
    cities: City[];
    left: number;
    top: number;
}

export type MapBounds = readonly [number, number, number, number];

// TypeScript 5.4 omits the native popover source option.
export interface ClusterPopoverElement extends HTMLDivElement {
    showPopover(options?: { source: HTMLElement }): void;
}

export interface ClusterPopover {
    toggle: (group: CityGroup, trigger: HTMLButtonElement) => void;
    close: (restoreFocus?: boolean) => void;
    reconcile: (markers: Map<string, HTMLButtonElement>) => void;
    destroy: () => void;
}
