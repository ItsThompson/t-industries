export interface NoteScreenshot {
    staticAssetPathWithDeployBase: string;
    alt: string;
    intrinsicPixelWidth: number;
    intrinsicPixelHeight: number;
}

export interface TriggerAppearance {
    classes: string;
    style: string;
}

export interface CardAppearance {
    classes: string;
    style: string | undefined;
    labelClasses: string;
    labelStyle: string | undefined;
    noteClasses: string;
    hintClasses: string;
}

export interface PhraseAppearance {
    trigger: (input: { accent: string; kind: PhraseKind }) => TriggerAppearance;
    card: (input: { accent: string }) => CardAppearance;
}

export interface NoteCard {
    label: string;
    note?: string;
    hint?: string;
    media?: NoteScreenshot;
}

export type Activate = (event: MouseEvent, trigger: HTMLElement) => void;

interface PhraseBase {
    target: string;
    accent: string;
}

/* navigate follows a destination, activate acts in place, describe only reveals its card. */
export type PhraseKind = 'navigate' | 'activate' | 'describe';

export type PhraseAction =
    | (PhraseBase & {
          kind: 'navigate';
          href: string;
          card?: NoteCard;
          onActivate?: Activate;
      })
    | (PhraseBase & { kind: 'activate'; onActivate: Activate; card?: NoteCard })
    | (PhraseBase & { kind: 'describe'; card: NoteCard });
