import type { CANVAS_ORIGIN_TOAST_KIND } from './toasts';

export type ToastKind = typeof CANVAS_ORIGIN_TOAST_KIND;

export interface Toast {
  readonly id: number;
  readonly kind: ToastKind;
}
