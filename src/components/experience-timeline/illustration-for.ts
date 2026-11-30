import { IllustrationKind, type RoleIllustration } from './types';

const illustrations = new Map<string, RoleIllustration>([
  ['coding-for-all', { kind: IllustrationKind.CODE, ink: '#D74D4D' }],
  ['coding-for-good', { kind: IllustrationKind.MUSIC_HEART, ink: '#D74D4D' }],
  ['msd', { kind: IllustrationKind.PIPELINE, ink: '#007D70' }],
  ['criisp', { kind: IllustrationKind.RESEARCH, ink: '#39789F' }],
  ['amazon', { kind: IllustrationKind.PARCEL, ink: '#BC7100' }],
]);

export function illustrationFor(id: string): RoleIllustration {
  const illustration = illustrations.get(id);
  if (!illustration) throw new Error(`Missing illustration for "${id}"`);
  return illustration;
}
