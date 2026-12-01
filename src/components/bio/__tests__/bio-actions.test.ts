import { describe, expect, it, vi } from 'vitest';
import { createBioActions } from '..';
import { OLD_SITE_NOTE } from '$lib/bio';

describe('lasting bio actions', () => {
    it('uses shared screenshot metadata without opening a terminal modal', () => {
        const action = createBioActions().years;
        expect(action.kind).toBe('describe');
        expect(action.card?.media).toBe(OLD_SITE_NOTE.screenshot);
        expect(action.card?.hint).toBeUndefined();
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
