import type { CityGroup, ClusterPopover, ClusterPopoverElement } from './types';

export function createClusterPopover(host: HTMLElement, onSelectCity: (cityId: string) => void): ClusterPopover {
    const document = host.ownerDocument;
    const view = document.defaultView;
    if (!view) throw new Error('Cluster popovers require a browser window.');
    const popover: ClusterPopoverElement = document.createElement('div');
    popover.id = 'places-cluster-popover';
    popover.className = 'cluster-popover';
    popover.setAttribute('popover', 'auto');
    popover.setAttribute('role', 'dialog');
    const hasNativePopover = typeof popover.showPopover === 'function' && typeof popover.hidePopover === 'function';
    popover.hidden = true;
    host.append(popover);
    let active: { group: CityGroup; trigger: HTMLButtonElement } | null = null;
    let shouldRestoreFocus = true;

    function position(): void {
        if (!active) return;
        const anchor = active.trigger.getBoundingClientRect();
        const card = popover.getBoundingClientRect();
        const left = Math.max(12, Math.min(anchor.left + anchor.width / 2 - card.width / 2, view!.innerWidth - card.width - 12));
        const below = anchor.bottom + 10;
        const preferredTop = below + card.height <= view!.innerHeight - 12 ? below : anchor.top - card.height - 10;
        const top = Math.max(12, Math.min(preferredTop, view!.innerHeight - card.height - 12));
        popover.style.left = `${left}px`;
        popover.style.top = `${top}px`;
    }

    function finishClose(): void {
        if (!active) return;
        const trigger = active.trigger;
        const hadFocus = popover.contains(document.activeElement);
        trigger.setAttribute('aria-expanded', 'false');
        active = null;
        popover.removeAttribute('data-open');
        if (!hasNativePopover) popover.hidden = true;
        if (shouldRestoreFocus && hadFocus && trigger.isConnected) trigger.focus({ preventScroll: true });
    }

    function close(restoreFocus = true): void {
        if (!active) return;
        const trigger = active.trigger;
        shouldRestoreFocus = restoreFocus;
        // Native hidePopover restores focus unless focus has already left the card.
        if (!restoreFocus && popover.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        if (hasNativePopover) popover.hidePopover();
        finishClose();
        if (restoreFocus && trigger.isConnected) trigger.focus({ preventScroll: true });
    }

    function beforeToggle(event: Event): void {
        if ('newState' in event && event.newState === 'closed') finishClose();
    }

    function handleClick(event: MouseEvent): void {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLButtonElement>('button');
        if (!button) return;
        if (button.hasAttribute('data-close-cluster')) {
            close();
            return;
        }
        const cityId = button.dataset.clusterCity;
        if (!cityId) return;
        close();
        onSelectCity(cityId);
    }

    function handleOutside(event: Event): void {
        if (!active || !(event.target instanceof Node)) return;
        if (!popover.contains(event.target) && !active.trigger.contains(event.target)) close(false);
    }

    function handleKeydown(event: KeyboardEvent): void {
        if (event.key !== 'Escape' || !active) return;
        event.preventDefault();
        close();
    }

    popover.addEventListener('beforetoggle', beforeToggle);
    popover.addEventListener('click', handleClick);
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('click', handleOutside, true);
    document.addEventListener('keydown', handleKeydown);
    view.addEventListener('scroll', position, { capture: true, passive: true });
    view.addEventListener('resize', position);

    return {
        close,
        toggle(group, trigger) {
            if (active?.group.id === group.id) {
                close();
                return;
            }
            close(false);
            const heading = document.createElement('div');
            heading.className = 'cluster-popover-heading';
            const title = document.createElement('span');
            title.textContent = `${group.cities.length} places`;
            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.setAttribute('data-close-cluster', '');
            closeButton.setAttribute('aria-label', 'Close city list');
            closeButton.textContent = '×';
            heading.append(title, closeButton);
            const list = document.createElement('ul');
            for (const city of group.cities) {
                const item = document.createElement('li');
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.clusterCity = city.id;
                const name = document.createElement('span');
                name.textContent = city.name;
                const region = document.createElement('small');
                region.textContent = city.region;
                button.append(name, region);
                item.append(button);
                list.append(item);
            }
            popover.replaceChildren(heading, list);
            popover.setAttribute('aria-label', `${group.cities.length} places`);
            popover.hidden = false;
            popover.setAttribute('data-open', '');
            active = { group, trigger };
            shouldRestoreFocus = true;
            trigger.focus({ preventScroll: true });
            trigger.setAttribute('aria-expanded', 'true');
            if (hasNativePopover) popover.showPopover({ source: trigger });
            popover.scrollTop = 0;
            position();
            popover.querySelector<HTMLButtonElement>('[data-cluster-city]')?.focus({ preventScroll: true });
        },
        reconcile(markers) {
            if (!active) return;
            const trigger = markers.get(active.group.id);
            if (trigger) {
                active.trigger = trigger;
                trigger.setAttribute('aria-expanded', 'true');
                position();
                return;
            }
            const focused = document.activeElement;
            const hadFocus = popover.contains(focused);
            const cityId = focused instanceof HTMLElement ? focused.dataset.clusterCity : undefined;
            const firstCityId = active.group.cities[0].id;
            close(false);
            if (!hadFocus) return;
            for (const marker of markers.values()) {
                if (marker.dataset.members?.split(' ').includes(cityId ?? firstCityId)) {
                    marker.focus({ preventScroll: true });
                    break;
                }
            }
        },
        destroy() {
            close(false);
            popover.removeEventListener('beforetoggle', beforeToggle);
            popover.removeEventListener('click', handleClick);
            document.removeEventListener('pointerdown', handleOutside, true);
            document.removeEventListener('click', handleOutside, true);
            document.removeEventListener('keydown', handleKeydown);
            view.removeEventListener('scroll', position, true);
            view.removeEventListener('resize', position);
            popover.remove();
        },
    };
}
