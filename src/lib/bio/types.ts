import type { NoteScreenshot } from '../../components/inline-phrase';

export interface BioActionSpec {
    target: string;
    label: string;
    accent: string;
    screenshot?: NoteScreenshot;
}

export interface SocialLink {
    href: string;
    name: string;
    markSrc: string;
}
