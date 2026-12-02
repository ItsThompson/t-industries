import {
  converter,
  formatHex,
  interpolate,
  parse,
  useMode,
  modeLrgb,
  modeRgb,
  wcagContrast,
} from "culori/fn";
import type { Color } from "culori/fn";
import { THEME_COLORS } from "../theme";

useMode(modeRgb);
useMode(modeLrgb);

const toRgb = converter("rgb");

export const HIGHLIGHT_BAND_ALPHA = 0.4;

export const HIGHLIGHT_BAND_ALPHA_HOVER = 0.54;

export const HIGHLIGHT_BAND_MIN_CONTRAST = 1.5;

const DARKEN_STEP = 0.1;

export function hexToRgbTriplet(hex: string): string {
  const { r, g, b } = toRgb(requireColor(hex));
  return [r, g, b].map((channel) => Math.round(channel * 255)).join(",");
}

export function highlightBandColor(accent: string): string {
  requireColor(accent);

  const background = THEME_COLORS.paper;
  if (wcagContrast(accent, background) >= HIGHLIGHT_BAND_MIN_CONTRAST) return accent;

  for (let amount = DARKEN_STEP; amount < 1; amount += DARKEN_STEP) {
    const darkened = mix(accent, THEME_COLORS.ink, amount);
    if (wcagContrast(darkened, background) >= HIGHLIGHT_BAND_MIN_CONTRAST)
      return darkened;
  }

  return THEME_COLORS.ink;
}

export function highlightBandStyle(accent: string): string {
  return [
    `--band:${hexToRgbTriplet(highlightBandColor(accent))}`,
    `--band-alpha:${HIGHLIGHT_BAND_ALPHA}`,
    `--band-alpha-hover:${HIGHLIGHT_BAND_ALPHA_HOVER}`,
  ].join(";");
}

function mix(from: string, to: string, amount: number): string {
  return formatHex(interpolate([from, to], "rgb")(amount));
}

function requireColor(color: string): Color {
  const parsed = parse(color);
  if (!parsed) {
    throw new Error(`expected a color, received "${color}"`);
  }
  return parsed;
}
