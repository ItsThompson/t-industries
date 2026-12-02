import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent } from "@testing-library/svelte";
import { WorkArrow, type ArrowRequest } from '.';
import { FADE_OUT_MS, FLIGHT_BASE_MS, FLIGHT_MIN_MS, FLIGHT_MAX_MS, FLIGHT_REFERENCE_LENGTH_PX } from '$lib/arrow-geometry';
import { highlightBandColor } from "$lib/highlight-style";

// jsdom reports zero for every rect, so the geometry is stubbed to a realistic
// wide layout: phrase at x=600, entry edge at x=360, layer spanning the page.
const TRIGGER_RECT = new DOMRect(600, 200, 120, 24);
const ENTRY_RECT = new DOMRect(360, 900, 720, 140);
const LAYER_RECT = new DOMRect(0, 0, 1280, 2400);
const LIGHT_ACCENT = "#ABDBFA";

let instance: WorkArrow | null = null;
let target: HTMLElement | null = null;
let rafCallback: ((now: number) => void) | null = null;

function mount(): WorkArrow {
  target = document.createElement("div");
  document.body.appendChild(target);
  instance = new WorkArrow({ target });
  return instance;
}

function stubEnvironment(innerWidth: number, reducedMotion: boolean): void {
  Object.defineProperty(window, "innerWidth", {
    value: innerWidth,
    configurable: true,
  });
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
  rafCallback = null;
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: (now: number) => void) => {
      rafCallback = callback;
      return 1;
    }),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
}

function stubGeometry(): { trigger: HTMLElement; entry: HTMLElement } {
  const svg = target!.querySelector("svg");
  if (!svg) throw new Error("No arrow layer rendered");

  svg.getBoundingClientRect = () => LAYER_RECT;

  const trigger = document.createElement("a");
  trigger.getClientRects = () => [TRIGGER_RECT] as unknown as DOMRectList;

  const entry = document.createElement("article");
  entry.getBoundingClientRect = () => ENTRY_RECT;

  return { trigger, entry };
}

function request(
  trigger: HTMLElement,
  entry: HTMLElement,
  overrides: Partial<ArrowRequest> = {},
): ArrowRequest {
  return {
    trigger,
    entry,
    accent: LIGHT_ACCENT,
    pointerInClientCoordinates: { x: 640, y: 212 },
    keyboard: false,
    ...overrides,
  };
}

function strokePath(): SVGPathElement {
  return target!.querySelectorAll("path")[0];
}

function headPath(): SVGPathElement {
  return target!.querySelectorAll("path")[1];
}

function group(): SVGGElement {
  return target!.querySelector("g")!;
}

/** Lets the one-task-delayed dismissal listener attach. */
async function flushArmTimer(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1));
}

function finishFade(): void {
  if (!rafCallback) throw new Error("No animation frame scheduled");
  rafCallback(performance.now() + FADE_OUT_MS + 1);
}

describe("WorkArrow", () => {
  afterEach(() => {
    instance?.$destroy();
    target?.remove();
    instance = null;
    target = null;
    Object.defineProperty(window, "innerWidth", {
      value: 1024,
      configurable: true,
    });
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("refuses to draw below the wide breakpoint", () => {
    stubEnvironment(900, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    expect(component.tryDraw(request(trigger, entry))).toBe(false);
    expect(strokePath().getAttribute("d") ?? "").toBe("");
    expect(group().getAttribute("opacity")).toBe("0");
  });

  it("refuses to draw under reduced motion", () => {
    stubEnvironment(1280, true);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    expect(component.tryDraw(request(trigger, entry))).toBe(false);
    expect(strokePath().getAttribute("d") ?? "").toBe("");
  });

  it("draws a path with the dash set for the draw-on", () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    expect(component.tryDraw(request(trigger, entry))).toBe(true);

    const stroke = strokePath();
    expect(stroke.getAttribute("d")?.startsWith("M")).toBe(true);
    expect(Number(stroke.style.strokeDasharray)).toBeGreaterThan(0);
    // The full length starts hidden, so frame zero draws nothing.
    expect(stroke.style.strokeDashoffset).toBe(stroke.style.strokeDasharray);
    expect(headPath().getAttribute("d")?.startsWith("M")).toBe(true);
    expect(group().getAttribute("opacity")).toBe("1");
  });

  it.each([0, 0.2, 0.42, 0.6, 0.9])('preserves the cubic flight curve, duration limits, and final head fade (random=%s)', (randomValue) => {
    stubEnvironment(1280, false);
    vi.spyOn(Math, 'random').mockReturnValue(randomValue);
    vi.spyOn(performance, 'now').mockReturnValue(100);
    const component = mount();
    const { trigger, entry } = stubGeometry();
    expect(component.tryDraw(request(trigger, entry))).toBe(true);
    const length = Number(strokePath().style.strokeDasharray);
    const duration = Math.min(FLIGHT_MAX_MS, Math.max(FLIGHT_MIN_MS,
      FLIGHT_BASE_MS * (length / FLIGHT_REFERENCE_LENGTH_PX)));
    if (!rafCallback) throw new Error('No animation scheduled');

    rafCallback(100 + duration / 2);
    expect(Number(strokePath().style.strokeDashoffset)).toBeCloseTo(length / 2);
    expect(headPath().getAttribute('opacity')).toBe('0');
    rafCallback(100 + duration * 0.94);
    expect(Number(headPath().getAttribute('opacity'))).toBeCloseTo(0.5);
    rafCallback(100 + duration);
    expect(Number(strokePath().style.strokeDashoffset)).toBe(0);
    expect(Number(headPath().getAttribute('opacity'))).toBeCloseTo(1, 12);
  });

  it('measures the pointed wrapped line in layer coordinates despite page scroll', () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();
    Object.defineProperty(window, 'scrollX', { configurable: true, value: 20 });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 150 });
    const svg = target!.querySelector('svg')!;
    svg.getBoundingClientRect = () => new DOMRect(40, 60, 1280, 2400);
    trigger.getClientRects = () => Object.assign([
      new DOMRect(600, 200, 120, 24), new DOMRect(600, 224, 80, 24),
    ], { item: (index: number) => [new DOMRect(600, 200, 120, 24), new DOMRect(600, 224, 80, 24)][index] });
    try {
      expect(component.tryDraw(request(trigger, entry, {
        pointerInClientCoordinates: { x: 620, y: 230 },
      }))).toBe(true);
      expect(strokePath().getAttribute('d')).toMatch(/^M562 176 /);
    } finally {
      Object.defineProperty(window, 'scrollX', { configurable: true, value: 0 });
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    }
  });

  it('cancels animation and clears the SVG when the component is destroyed', () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();
    expect(component.tryDraw(request(trigger, entry))).toBe(true);
    const drawnGroup = group();
    const drawnStroke = strokePath();
    component.$destroy();
    instance = null;
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
    expect(drawnGroup.getAttribute('opacity')).toBe('0');
    expect(drawnStroke.getAttribute('d')).toBe('');
  });

  it("strokes in the darkened accent, never the raw accent", () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    component.tryDraw(request(trigger, entry));

    const darkened = highlightBandColor(LIGHT_ACCENT);
    expect(darkened).not.toBe(LIGHT_ACCENT);
    expect(strokePath().getAttribute("stroke")).toBe(darkened);
    expect(headPath().getAttribute("fill")).toBe(darkened);
  });

  it("clears the path after the fade when Escape is pressed", async () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    component.tryDraw(request(trigger, entry));
    await flushArmTimer();

    fireEvent.keyDown(document, { key: "Escape" });
    finishFade();

    expect(strokePath().getAttribute("d") ?? "").toBe("");
    expect(headPath().getAttribute("d") ?? "").toBe("");
    expect(group().getAttribute("opacity")).toBe("0");
  });

  it("returns focus to the phrase when a keyboard activation is escaped", async () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();
    const focus = vi.spyOn(trigger, "focus");

    component.tryDraw(
      request(trigger, entry, {
        pointerInClientCoordinates: null,
        keyboard: true,
      }),
    );
    await flushArmTimer();

    fireEvent.keyDown(document, { key: "Escape" });
    finishFade();

    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("dismisses on resize, since the measured path no longer fits", async () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    component.tryDraw(request(trigger, entry));
    await flushArmTimer();

    window.dispatchEvent(new Event("resize"));
    finishFade();

    expect(strokePath().getAttribute("d") ?? "").toBe("");
  });

  it("replaces the arrow on a second draw, which the first dismissal listener cannot kill", async () => {
    stubEnvironment(1280, false);
    const component = mount();
    const first = stubGeometry();
    const second = stubGeometry();

    component.tryDraw(request(first.trigger, first.entry));
    await flushArmTimer();

    component.tryDraw(request(second.trigger, second.entry));
    // The click that started the second arrow is still bubbling: the old
    // document listener must already be gone.
    document.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flushArmTimer();

    expect(strokePath().getAttribute("d")?.startsWith("M")).toBe(true);
    expect(group().getAttribute("opacity")).toBe("1");

    // A later click dismisses the replacement.
    document.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    finishFade();

    expect(strokePath().getAttribute("d") ?? "").toBe("");
  });

  it("dismisses on a plain click anywhere on the document", async () => {
    stubEnvironment(1280, false);
    const component = mount();
    const { trigger, entry } = stubGeometry();

    component.tryDraw(request(trigger, entry));
    await flushArmTimer();
    document.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    finishFade();

    expect(strokePath().getAttribute("d") ?? "").toBe("");
  });
});
