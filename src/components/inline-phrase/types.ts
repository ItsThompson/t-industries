export interface NoteScreenshot {
    staticAssetPathWithDeployBase: string;
    alt: string;
    intrinsicPixelWidth: number;
    intrinsicPixelHeight: number;
}

export interface NoteCard {
    label: string;
    note?: string;
    media?: NoteScreenshot;
}

export type Activate = (event: MouseEvent, trigger: HTMLElement) => void;

interface PhraseBase {
    target: string;
    accent: string;
}

export type PhraseAction =
    | (PhraseBase & {
          kind: 'navigate';
          href: string;
          card?: NoteCard;
          onActivate?: Activate;
      })
    | (PhraseBase & { kind: 'describe'; card: NoteCard })
    | (PhraseBase & {
          kind: 'toggle';
          pressed: boolean;
          onActivate: Activate;
          card?: never;
      });
