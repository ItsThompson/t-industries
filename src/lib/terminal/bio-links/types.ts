import type { BioActionSpec } from '../../bio';
import type { NoteScreenshot } from '../../../components/inline-phrase';

export interface BioLinkSpec extends BioActionSpec {
    href: string;
}

export interface OldSiteSpec extends BioActionSpec {
    screenshot: NoteScreenshot;
    url: string;
    heading: string;
}
