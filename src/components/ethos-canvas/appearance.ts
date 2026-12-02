import type { SheetAppearance } from './types';

export const ETHOS_APPEARANCE: Record<string, SheetAppearance> = {
    'global-perspective': {
        illustration: 'globe', number: '01', selectedPaper: '#E4EDDB', accent: '#62734F',
        labelInk: '#52623F', rotation: '-2.5deg', mobileRotation: '-1deg', offset: '0px'
    },
    'continuous-learning': {
        illustration: 'notebook', number: '02', selectedPaper: '#FAF0CF', accent: '#9B7B32',
        labelInk: '#785E24', rotation: '2deg', mobileRotation: '0.7deg', offset: '75px'
    },
    'impactful-purpose': {
        illustration: 'target', number: '03', selectedPaper: '#F5DFD5', accent: '#A05F4A',
        labelInk: '#874E3C', rotation: '-1.4deg', mobileRotation: '-0.5deg', offset: '23px'
    }
};
