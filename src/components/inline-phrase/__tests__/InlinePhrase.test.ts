import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import { InlinePhrase } from '..';
import type { NoteScreenshot } from '..';
import type { Activate, NoteCard, PhraseAction } from '..';
import { treatmentFor } from '$lib/styles/__tests__/stylesheet';
import { THEME_COLORS } from '$lib/theme';

const ACCENT = '#FF6363';

const MEDIA: NoteScreenshot = {
    staticAssetPathWithDeployBase: '/old-site.png',
    alt: 'Screenshot of the first website',
    intrinsicPixelWidth: 2048,
    intrinsicPixelHeight: 1610,
};

const CARD: NoteCard = {
    label: 'Label / Test',
    note: 'A note that is long enough to describe what the action reveals.',
};

function reveal(card: NoteCard = CARD): PhraseAction {
    return { kind: 'describe', target: 'test', accent: ACCENT, card };
}

function navigate(props: { href?: string; card?: NoteCard; onActivate?: Activate } = {}): PhraseAction {
    return {
        kind: 'navigate',
        target: 'test',
        accent: ACCENT,
        href: props.href ?? '/experience',
        card: 'card' in props ? props.card : CARD,
        onActivate: props.onActivate,
    };
}

function renderPhrase(action: PhraseAction = reveal()) {
    return render(InlinePhrase, { props: { action } });
}

function trigger(container: HTMLElement): HTMLElement {
    const element = container.firstElementChild;
    if (!element) throw new Error('No phrase rendered');
    return element as HTMLElement;
}

function cardFor(container: HTMLElement): HTMLElement {
    const element = container.querySelector<HTMLElement>('[role="tooltip"]');
    if (!element) throw new Error('No card rendered');
    return element;
}

describe('InlinePhrase', () => {
    afterEach(() => {
        cleanup();
    });

    it('paints the trigger and card with the site treatments', () => {
        const { container } = render(InlinePhrase, { props: { action: reveal() } });
        expect(treatmentFor(trigger(container))['background-color']).toBe('rgba(var(--band), var(--band-alpha))');
        expect(trigger(container).className).toContain('cursor-help');
        expect(treatmentFor(cardFor(container))['background-color']).toBe(THEME_COLORS['paper-raised']);
        expect(trigger(container).className).not.toContain('border-dotted');
    });

    it('adds caller classes to the trigger without replacing its appearance', () => {
        const { container } = render(InlinePhrase, {
            props: { action: navigate(), class: 'work-link' },
        });
        const element = trigger(container);

        expect(element.classList.contains('work-link')).toBe(true);
        expect(element.classList.contains('highlight-band')).toBe(true);
        expect(element.getAttribute('href')).toBe('/experience');
        expect(element.style.getPropertyValue('--band')).toBe('255,99,99');
        expect(element.className).toBe(element.className.trim());
        expect(element.className).not.toContain('  ');
    });

    describe('placing the card', () => {
        const FIRST_LINE = new DOMRect(0, 100, 300, 20);
        const SECOND_LINE = new DOMRect(0, 120, 120, 20);

        /** A phrase that wrapped, so the browser reports one rect per line. */
        function wrapAcrossTwoLines(element: HTMLElement): void {
            element.getClientRects = () => [FIRST_LINE, SECOND_LINE] as unknown as DOMRectList;
            // The union spans the paragraph, which is what made the card land badly.
            element.getBoundingClientRect = () => new DOMRect(0, 100, 300, 40);
        }

        function cardLeft(container: HTMLElement): string | undefined {
            return cardFor(container).style.left;
        }

        it('anchors the card to the line the pointer is on', async () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);
            wrapAcrossTwoLines(element);

            // Inside the second, shorter line.
            await fireEvent.mouseEnter(element, { clientX: 100, clientY: 130 });
            await tick();

            // Centred on the 120px line, not on the 300px union of both.
            expect(cardLeft(container)).toBe('60px');
        });

        it('follows the pointer as it moves between lines', async () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);
            wrapAcrossTwoLines(element);

            await fireEvent.mouseEnter(element, { clientX: 200, clientY: 110 });
            await tick();
            expect(cardLeft(container)).toBe('150px');

            await fireEvent.mouseMove(element, { clientX: 100, clientY: 130 });
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            await tick();

            expect(cardLeft(container)).toBe('60px');
        });

        it('measures the rendered card before positioning it', async () => {
            const { container } = renderPhrase(reveal());
            trigger(container).getBoundingClientRect = () => new DOMRect(100, 100, 120, 20);
            cardFor(container).getBoundingClientRect = () => new DOMRect(0, 0, 256, 96);

            await fireEvent.focus(trigger(container));
            await tick();

            expect(cardFor(container).style.left).toBe('32px');
            expect(cardFor(container).style.top).toBe('128px');
        });

        it('repositions an open card when the viewport resizes', async () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);
            element.getBoundingClientRect = () => new DOMRect(100, 100, 120, 20);
            await fireEvent.focus(element);
            await tick();
            expect(cardFor(container).style.left).toBe('160px');

            element.getBoundingClientRect = () => new DOMRect(200, 100, 120, 20);
            await fireEvent.resize(window);
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            await tick();

            expect(cardFor(container).style.left).toBe('260px');
        });

        it('anchors to the first line when focus opens the card', async () => {
            const { container } = renderPhrase(reveal());
            wrapAcrossTwoLines(trigger(container));

            await fireEvent.focus(trigger(container));
            await tick();

            expect(cardLeft(container)).toBe('150px');
        });

        it('closes the card once its phrase scrolls out of view', async () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);
            element.getBoundingClientRect = () => new DOMRect(0, 100, 120, 20);
            await fireEvent.focus(element);
            await tick();
            expect(cardFor(container).classList.contains('visible')).toBe(true);

            element.getBoundingClientRect = () => new DOMRect(0, window.innerHeight + 100, 120, 20);
            await fireEvent.scroll(window);
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            await tick();

            expect(cardFor(container).className).toContain('invisible');
        });
    });

    describe('trigger semantics', () => {
        it('renders an anchor with the given destination, leaving link semantics native', () => {
            const { container } = renderPhrase(navigate({ href: '/experience' }));
            const element = trigger(container);

            expect(element.tagName).toBe('A');
            expect(element.getAttribute('href')).toBe('/experience');
            expect(element.hasAttribute('role')).toBe(false);
        });

        it('renders a focusable span when the phrase only reveals its card', () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);

            expect(element.tagName).toBe('SPAN');
            expect(element.getAttribute('tabindex')).toBe('0');
            expect(element.hasAttribute('role')).toBe(false);
            expect(element.hasAttribute('href')).toBe(false);
            expect(container.querySelector('a')).toBeNull();
            expect(container.querySelector('button')).toBeNull();
        });

        it('describes the trigger with its card, in the document', () => {
            const { container } = renderPhrase(reveal());
            const element = trigger(container);

            expect(element.getAttribute('aria-describedby')).toBe(cardFor(container).id);
        });
    });

    describe('toggle phrases', () => {
        it('renders a native button with its controlled state and no tooltip', async () => {
            const onActivate = vi.fn();
            const action: PhraseAction = {
                kind: 'toggle', target: 'drawings', accent: ACCENT,
                pressed: false, onActivate,
            };
            const view = renderPhrase(action);
            const button = view.getByRole('button');
            expect(button.getAttribute('type')).toBe('button');
            expect(button.getAttribute('aria-pressed')).toBe('false');
            expect(button.hasAttribute('aria-describedby')).toBe(false);
            expect(view.container.querySelector('[role="tooltip"]')).toBeNull();

            await view.rerender({ action: { ...action, pressed: true } });
            expect(button.getAttribute('aria-pressed')).toBe('true');
        });

        it('passes activation to the caller without changing controlled state itself', async () => {
            const onActivate = vi.fn();
            const view = renderPhrase({
                kind: 'toggle', target: 'drawings', accent: ACCENT,
                pressed: false, onActivate,
            });
            const button = view.getByRole('button');
            const event = new MouseEvent('click', { bubbles: true });
            await fireEvent(button, event);
            expect(onActivate).toHaveBeenCalledExactlyOnceWith(event, button);
            expect(button.getAttribute('aria-pressed')).toBe('false');
        });
    });

    describe('a phrase with no card', () => {
        function cardless(props: { onActivate?: Activate } = {}): PhraseAction {
            return {
                kind: 'navigate',
                target: 'test',
                accent: ACCENT,
                href: '#experience-amazon',
                onActivate: props.onActivate,
            };
        }

        it('renders a plain link, with no card to describe it', () => {
            const { container } = renderPhrase(cardless());
            const element = trigger(container);

            expect(element.tagName).toBe('A');
            expect(element.getAttribute('href')).toBe('#experience-amazon');
            expect(element.hasAttribute('aria-describedby')).toBe(false);
            expect(container.querySelector('[role="tooltip"]')).toBeNull();
        });

        it('follows its destination, since nothing else can happen', async () => {
            const { container } = renderPhrase(cardless());

            await fireEvent.click(trigger(container));
            await tick();

            expect(trigger(container).getAttribute('href')).toBe('#experience-amazon');
        });

        it.each([
            { detail: 1 },
            { detail: 0 },
            { ctrlKey: true },
            { metaKey: true },
            { shiftKey: true },
            { altKey: true },
            { button: 1 },
        ])('passes the original click to the caller without preventing navigation: %j', async (options) => {
            const onActivate = vi.fn();
            const { container } = renderPhrase(cardless({ onActivate }));
            const element = trigger(container);
            const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...options });

            await fireEvent(element, event);

            expect(onActivate).toHaveBeenCalledExactlyOnceWith(event, element);
            expect(onActivate.mock.calls[0][0]).toBe(event);
            expect(event.defaultPrevented).toBe(false);
        });

        it('lets the caller prevent native navigation', async () => {
            const { container } = renderPhrase(cardless({ onActivate: (event) => event.preventDefault() }));
            const event = new MouseEvent('click', { bubbles: true, cancelable: true });

            await fireEvent(trigger(container), event);

            expect(event.defaultPrevented).toBe(true);
        });

        it('leaves keyboard activation to the browser, so Enter follows the link', async () => {
            const onActivate = vi.fn();
            const { container } = renderPhrase(cardless({ onActivate }));

            const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
            const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
            await fireEvent(trigger(container), enter);
            await fireEvent(trigger(container), space);

            expect(onActivate).not.toHaveBeenCalled();
            expect(enter.defaultPrevented).toBe(false);
            expect(space.defaultPrevented).toBe(false);
        });

        it('reveals nothing on hover or focus', async () => {
            const { container } = renderPhrase(cardless());

            await fireEvent.mouseEnter(trigger(container));
            await tick();
            await fireEvent.focus(trigger(container));
            await tick();

            expect(container.querySelector('[role="tooltip"]')).toBeNull();
        });
    });

    describe('revealing the card', () => {
        it('keeps the card hidden until the reader asks for it', () => {
            const { container } = renderPhrase(reveal());

            expect(cardFor(container).className).toContain('invisible');
        });

        it('shows the card on hover', async () => {
            const { container } = renderPhrase(reveal());

            await fireEvent.mouseEnter(trigger(container));
            await tick();

            expect(cardFor(container).className).toContain('visible');
        });

        it('shows the card on keyboard focus', async () => {
            const { container } = renderPhrase(reveal());

            await fireEvent.focus(trigger(container));
            await tick();

            expect(cardFor(container).className).toContain('visible');
        });

        it('hides the card when the pointer leaves', async () => {
            const { container } = renderPhrase(reveal());

            await fireEvent.mouseEnter(trigger(container));
            await tick();
            await fireEvent.mouseLeave(trigger(container));
            await tick();

            expect(cardFor(container).className).toContain('invisible');
        });

        it('hides the card when focus leaves the phrase', async () => {
            const { container } = renderPhrase(reveal());
            await fireEvent.focus(trigger(container));
            await tick();
            expect(cardFor(container).classList.contains('visible')).toBe(true);

            await fireEvent.blur(trigger(container));
            await tick();

            expect(cardFor(container).classList.contains('invisible')).toBe(true);
        });

        it('keeps the card open when focus scrolls an onscreen phrase', async () => {
            const { container } = renderPhrase(reveal());
            trigger(container).getBoundingClientRect = () => new DOMRect(100, 100, 120, 20);
            await fireEvent.focus(trigger(container));
            await tick();

            await fireEvent.scroll(window);
            await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            await tick();

            expect(cardFor(container).classList.contains('visible')).toBe(true);
        });

        it('hides the card on Escape', async () => {
            const { container } = renderPhrase(reveal());

            await fireEvent.focus(trigger(container));
            await tick();
            await fireEvent.keyDown(trigger(container), { key: 'Escape' });
            await tick();

            expect(cardFor(container).className).toContain('invisible');
        });
    });

    describe('media in the card', () => {
        it('fetches nothing before the card opens', () => {
            const { container } = renderPhrase(reveal({ label: 'Label / Test', media: MEDIA }));

            expect(cardFor(container).querySelector('img')).toBeNull();
        });

        it('renders the image with its alt text and intrinsic size once open', async () => {
            const { container } = renderPhrase(reveal({ label: 'Label / Test', media: MEDIA }));

            await fireEvent.focus(trigger(container));
            await tick();

            const image = cardFor(container).querySelector('img');
            if (!image) throw new Error('No image rendered');

            expect(image.getAttribute('src')).toBe('/old-site.png');
            expect(image.getAttribute('alt')).toBe('Screenshot of the first website');
            expect(image.getAttribute('width')).toBe('2048');
            expect(image.getAttribute('height')).toBe('1610');
            expect(image.className).toContain('w-full');
        });

        it('drops the image again when the card closes', async () => {
            const { container } = renderPhrase(reveal({ label: 'Label / Test', media: MEDIA }));

            await fireEvent.focus(trigger(container));
            await tick();
            await fireEvent.blur(trigger(container));
            await tick();

            expect(cardFor(container).querySelector('img')).toBeNull();
        });

        it('renders no image when the card has none', async () => {
            const { container } = renderPhrase(reveal());

            await fireEvent.focus(trigger(container));
            await tick();

            expect(cardFor(container).querySelector('img')).toBeNull();
        });

        it('leaves out the description line when the card has no note', async () => {
            const { container } = renderPhrase(reveal({ label: 'Label / Test', media: MEDIA }));

            await fireEvent.focus(trigger(container));
            await tick();

            const card = cardFor(container);
            expect(card.querySelector('img')).toBeTruthy();
            expect(card.textContent).toContain('Label / Test');
            expect(card.textContent).not.toContain('A note that is long enough');
        });
    });

    describe('highlight and card treatments', () => {
        it('paints a band behind the words instead of a dotted underline', () => {
            const element = trigger(renderPhrase().container);

            expect(treatmentFor(element)['background-color']).toBe('rgba(var(--band), var(--band-alpha))');
            expect(element.className).not.toContain('border-dotted');
        });

        it('takes the band color from the accent, without painting the glyphs', () => {
            const element = trigger(renderPhrase().container);

            expect(element.style.getPropertyValue('--band')).toBe('255,99,99');
            expect(element.style.getPropertyValue('--band-alpha')).toBe('0.4');
            expect(element.style.getPropertyValue('--band-alpha-hover')).toBe('0.54');
            expect(element.style.color).toBe('');
        });

        it('clones the band across lines, so a wrapped phrase keeps its edges', () => {
            expect(treatmentFor(trigger(renderPhrase().container))).toMatchObject({
                'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone',
            });
        });

        it('outlines focus in ink, because a light accent is invisible on paper', () => {
            expect(treatmentFor(trigger(renderPhrase().container), ':focus-visible')['outline-color']).toBe(THEME_COLORS.ink);
        });

        it('renders the card on raised paper', () => {
            const { container } = renderPhrase();

            expect(treatmentFor(cardFor(container))['background-color']).toBe(THEME_COLORS['paper-raised']);
            expect(cardFor(container).className).not.toContain('bg-black');
        });

        it('keeps the accent border off the card', () => {
            const style = cardFor(renderPhrase().container).getAttribute('style') ?? '';

            expect(style).not.toContain('border-color');
            expect(style).not.toContain('undefined');
        });

        it('labels the card in ink, so the accent never carries text', () => {
            const label = cardFor(renderPhrase().container).firstElementChild;

            if (!label) throw new Error('No label rendered');
            expect(treatmentFor(label).color).toBe(THEME_COLORS.ink);
            expect(label.getAttribute('style')).toBeNull();
        });

        it('gives a reveal-only phrase the help cursor, and no destination', () => {
            const { container } = renderPhrase();
            const element = trigger(container);

            expect(element.tagName).toBe('SPAN');
            expect(element.getAttribute('tabindex')).toBe('0');
            expect(element.hasAttribute('href')).toBe(false);
            expect(element.getAttribute('aria-describedby')).toBe(cardFor(container).id);
            expect(element.className).toContain('cursor-help');
            expect(element.className).toBe(element.className.trim());
            expect(element.className).not.toContain('  ');
        });

        it('keeps the navigation cursor on a phrase that goes somewhere', () => {
            const { container } = renderPhrase(navigate());

            expect(trigger(container).className).not.toContain('cursor-help');
        });

        it('keeps the card position logic, so a note card lands on its line', async () => {
            const { container } = renderPhrase();
            const element = trigger(container);
            element.getClientRects = () => [new DOMRect(0, 100, 300, 20)] as unknown as DOMRectList;
            element.getBoundingClientRect = () => new DOMRect(0, 100, 300, 20);

            await fireEvent.mouseEnter(element, { clientX: 150, clientY: 110 });
            await tick();

            expect(cardFor(container).style.left).toBe('150px');
        });
    });
});
