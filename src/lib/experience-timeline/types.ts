export enum IllustrationKind {
  CODE = 'code',
  MUSIC_HEART = 'music-heart',
  PIPELINE = 'pipeline',
  RESEARCH = 'research',
  PARCEL = 'parcel',
}

export interface RoleIllustration {
  kind: IllustrationKind;
  ink: string;
}
