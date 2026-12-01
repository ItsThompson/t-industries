export interface ArrowRequest {
    trigger: HTMLElement;
    entry: HTMLElement;
    accent: string;
    pointerInClientCoordinates: { x: number; y: number } | null;
    keyboard: boolean;
}

export interface ActiveArrow {
    trigger: HTMLElement;
    keyboard: boolean;
    length: number;
    durationMs: number;
    startedAt: number;
    dismissing: boolean;
    dismissStart: number;
}

export interface LineRect {
    left: number;
    top: number;
    width: number;
    height: number;
}

export interface ArrowElements {
    svgElement: SVGSVGElement;
    groupElement: SVGGElement;
    strokeElement: SVGPathElement;
    headElement: SVGPathElement;
}

export interface ArrowSettings {
    minTurnRadius: number;
    random: () => number;
}

export interface WorkArrowController {
    tryDraw: (request: ArrowRequest, settings: ArrowSettings) => boolean;
    clearArrow: () => void;
}
