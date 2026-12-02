import { describe, expect, it, vi } from 'vitest';
import { createBioActions } from '../bio-actions';
import { OLD_SITE_NOTE } from '$lib/bio';

vi.mock('$app/paths', () => ({ base: '/deployed' }));

describe('biography actions', () => {
    const WORK_IDS = ['amazon', 'msd', 'criisp'] as const;

    it('names all five surviving phrases with unique targets and organization accents', () => {
        const actions = createBioActions();
        const phrases = [actions.years, actions.places, ...WORK_IDS.map((id) => actions.work(id))];

        expect(phrases).toHaveLength(5);
        expect(new Set(phrases.map((phrase) => phrase.target)).size).toBe(5);
        for (const phrase of phrases) {
            expect(phrase.target.length).toBeGreaterThan(0);
            expect(phrase.accent.length).toBeGreaterThan(0);
            if (phrase.card) expect(phrase.card.label.length).toBeGreaterThan(0);
        }
        expect(WORK_IDS.map((id) => actions.work(id).accent)).toEqual(['#FF9900', '#009484', '#ABDBFA']);
    });

    it('keeps every work phrase as a native hash link without a duplicate card', () => {
        for (const id of WORK_IDS) {
            const action = createBioActions().work(id);
            if (action.kind !== 'navigate') throw new Error('Expected a work link');
            expect(action.href).toBe(`#experience-${id}`);
            expect(action.onActivate).toBeUndefined();
            expect(action.card).toBeUndefined();
        }
    });
    it('uses a real places link with the deployment base', () => {
        const action = createBioActions().places;
        if (action.kind !== 'navigate') throw new Error('Expected a places link');
        expect(action.href).toBe('/deployed/places');
        expect(action.onActivate).toBeUndefined();
    });

    it('uses shared screenshot metadata for the descriptive years phrase', () => {
        const action = createBioActions().years;
        expect(action.kind).toBe('describe');
        expect(action.card?.media).toBe(OLD_SITE_NOTE.screenshot);
    });

    it('keeps native role navigation when the caller supplies no jump behavior', () => {
        const action = createBioActions().work('amazon');
        if (action.kind !== 'navigate') throw new Error('Expected a link');
        expect(action.href).toBe('#experience-amazon');
        expect(action.onActivate).toBeUndefined();
        expect(action.card).toBeUndefined();
    });

    it('forwards the original event so the route retains modifier and fallback decisions', () => {
        const jump = vi.fn();
        const action = createBioActions(jump).work('msd');
        const event = new MouseEvent('click', { ctrlKey: true, detail: 1 });
        const trigger = document.createElement('a');
        if (action.kind !== 'navigate') throw new Error('Expected a link');
        action.onActivate?.(event, trigger);
        expect(jump).toHaveBeenCalledWith('msd', trigger, event);
        expect(event.defaultPrevented).toBe(false);
    });
});
