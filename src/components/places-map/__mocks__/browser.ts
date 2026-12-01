import { vi } from 'vitest';

export function installMapMeasurements(initialWidth = 1094, initialHeight = initialWidth / 2) {
    let width = initialWidth;
    let height = initialHeight;
    const observers = new Map<ResizeObserver, { callback: ResizeObserverCallback; target: Element }>();
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.matches('.world-map .map-drawing') ? width : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) {
        return this.matches('.world-map .map-drawing') ? height : 0;
    });
    class MapResizeObserver implements ResizeObserver {
        constructor(private callback: ResizeObserverCallback) {}
        observe(target: Element) {
            observers.set(this, { callback: this.callback, target });
            const size = { inlineSize: width, blockSize: height };
            this.callback([{
                target, contentRect: new DOMRect(0, 0, width, height),
                contentBoxSize: [size], borderBoxSize: [size], devicePixelContentBoxSize: [size],
            }], this);
        }
        unobserve() { observers.delete(this); }
        disconnect() { observers.delete(this); }
    }
    vi.stubGlobal('ResizeObserver', MapResizeObserver);
    return {
        get observerCount() { return observers.size; },
        resize(nextWidth: number, nextHeight = nextWidth / 2) {
            width = nextWidth;
            height = nextHeight;
            for (const [observer, { callback, target }] of observers) {
                const contentRect = new DOMRect(0, 0, width, height);
                const size = { inlineSize: width, blockSize: height };
                callback([{ target, contentRect, contentBoxSize: [size], borderBoxSize: [size], devicePixelContentBoxSize: [size] }], observer);
            }
        },
    };
}

export function installNativePopover() {
    const sources = new WeakMap<HTMLElement, HTMLElement>();
    const openPopovers = new Set<HTMLElement>();
    const matches = HTMLElement.prototype.matches;
    vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (this: HTMLElement, selector: string) {
        return selector === ':popover-open' ? this.hasAttribute('data-native-open') : matches.call(this, selector);
    });
    const showDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'showPopover');
    const hideDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidePopover');
    Object.defineProperty(HTMLElement.prototype, 'showPopover', { configurable: true, value: function (this: HTMLElement) {
        if (document.activeElement instanceof HTMLElement) sources.set(this, document.activeElement);
        openPopovers.add(this);
        this.setAttribute('data-native-open', '');
        this.dispatchEvent(Object.assign(new Event('beforetoggle'), { oldState: 'closed', newState: 'open' }));
    } });
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', { configurable: true, value: function (this: HTMLElement) {
        const shouldRestore = this.contains(document.activeElement);
        const source = sources.get(this);
        this.dispatchEvent(Object.assign(new Event('beforetoggle'), { oldState: 'open', newState: 'closed' }));
        this.removeAttribute('data-native-open');
        openPopovers.delete(this);
        if (shouldRestore && source?.isConnected) source.focus();
    } });
    function nativeLightDismiss(event: Event) {
        if (!(event.target instanceof Element)) return;
        const invoker = event.target.closest('button[popovertarget]');
        for (const popover of openPopovers) {
            if (!popover.contains(event.target) && invoker?.getAttribute('popovertarget') !== popover.id) popover.hidePopover();
        }
    }
    function nativeDefaultToggle(event: MouseEvent) {
        if (event.defaultPrevented || !(event.target instanceof Element)) return;
        const invoker = event.target.closest('button[popovertarget]');
        const id = invoker?.getAttribute('popovertarget');
        const popover = id ? document.getElementById(id) : null;
        if (!popover) return;
        if (openPopovers.has(popover)) popover.hidePopover();
        else popover.showPopover();
    }
    document.addEventListener('pointerdown', nativeLightDismiss);
    document.addEventListener('click', nativeDefaultToggle);
    return () => {
        document.removeEventListener('pointerdown', nativeLightDismiss);
        document.removeEventListener('click', nativeDefaultToggle);
        if (showDescriptor) Object.defineProperty(HTMLElement.prototype, 'showPopover', showDescriptor);
        else Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
        if (hideDescriptor) Object.defineProperty(HTMLElement.prototype, 'hidePopover', hideDescriptor);
        else Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
    };
}
