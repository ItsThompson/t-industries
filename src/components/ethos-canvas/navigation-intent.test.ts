import { afterEach, describe, expect, it } from 'vitest';
import { captureEthosNavigation, consumeEthosNavigation } from './navigation-intent';

const destination = new URL('http://localhost/ethos?highlight=continuous-learning');

function activate(options: MouseEventInit = {}): MouseEvent {
    const anchor = document.createElement('a');
    anchor.href = destination.href;
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0, ...options });
    anchor.addEventListener('click', captureEthosNavigation);
    anchor.dispatchEvent(event);
    return event;
}

afterEach(() => consumeEthosNavigation(destination));

describe('ethos navigation focus intent', () => {
    it('starts without focus intent on a direct visit', () => {
        expect(consumeEthosNavigation(destination)).toBe(false);
    });

    it('consumes keyboard intent exactly once for the matching destination', () => {
        activate();
        expect(consumeEthosNavigation(destination)).toBe(true);
        expect(consumeEthosNavigation(destination)).toBe(false);
    });

    it('drops stale intent when navigation reaches a different destination', () => {
        activate();
        expect(consumeEthosNavigation(new URL('http://localhost/ethos?highlight=impactful-purpose'))).toBe(false);
        expect(consumeEthosNavigation(destination)).toBe(false);
    });

    it.each([{ detail: 1 }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])('keeps native clicks unchanged and clears stale intent for %j', options => {
        activate();
        const event = activate(options);
        expect(event.defaultPrevented).toBe(false);
        expect(consumeEthosNavigation(destination)).toBe(false);
    });
});
