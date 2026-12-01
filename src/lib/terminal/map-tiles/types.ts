export interface MapTile {
	key: string;
	url: string;
	/** Percentages of the map box, so the whole layout scales with its container. */
	left: number;
	top: number;
	width: number;
	height: number;
}

export interface MapMarker {
	id: string;
	name: string;
	/** Where the marker is drawn, after collision nudging. */
	left: number;
	top: number;
	/** The city's true position, used for the leader line when nudged. */
	anchorLeft: number;
	anchorTop: number;
	shifted: boolean;
}

export interface MapLayout {
	zoom: number;
	/** Intrinsic size in CSS pixels at this zoom. */
	width: number;
	height: number;
	tiles: MapTile[];
	markers: MapMarker[];
}

export interface MapOptions {
	minZoom?: number;
	maxZoom?: number;
	/** Upper bound on tile requests for one map. */
	maxTiles?: number;
	/** Space kept around the outermost places, in CSS pixels. */
	padding?: number;
}
