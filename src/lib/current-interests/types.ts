import type { Readable } from 'svelte/store';

export type InterestState =
  | { kind: 'loading' }
  | { kind: 'success'; items: string[] }
  | { kind: 'error' };

export interface CurrentInterestsStore extends Readable<InterestState> {
  retry(): void;
}
