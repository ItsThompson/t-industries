let keyboardDestination: string | null = null;

export function captureEthosNavigation(event: MouseEvent): void {
    keyboardDestination = null;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.detail !== 0 || !(event.currentTarget instanceof HTMLAnchorElement)) return;

    const destination = new URL(event.currentTarget.href);
    keyboardDestination = destination.pathname + destination.search + destination.hash;
}

export function consumeEthosNavigation(destination: URL): boolean {
    const pending = keyboardDestination;
    keyboardDestination = null;
    return pending === destination.pathname + destination.search + destination.hash;
}
