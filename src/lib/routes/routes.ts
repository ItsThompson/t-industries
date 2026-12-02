import type { TerminalPage } from './types';
/** The canvas sits at the site root; the original site pages live under the terminal. */
export const CANVAS_PATH = "/";
export const CANVAS_EXPERIENCE_PATH = "/experience";
export const CANVAS_PLACES_PATH = "/places";
export const CANVAS_ETHOS_PATH = "/ethos";

export const TERMINAL_PATH = "/terminal";

export function terminalPath(page: TerminalPage): string {
  return `${TERMINAL_PATH}/${page}`;
}
