import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import { MarginObjects } from '..';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('MarginObjects', () => {
  it('keeps the row collapsed without drawings by default', () => {
    const { container } = render(MarginObjects);
    expect(container.querySelector('.margin-objects')?.classList.contains('visible')).toBe(false);
    expect(container.querySelectorAll('img')).toHaveLength(0);
  });

  it('removes hidden drawings and creates fresh ones on the next reveal', async () => {
    // Keep animation frame timestamps on the same clock that Svelte reads.
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(window.performance.now()), 16));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
    const view = render(MarginObjects, { props: { visible: true } });
    const original = view.container.querySelector('img');
    original?.style.setProperty('--drag-x', '40px');
    await view.rerender({ visible: false });
    await waitFor(() => expect(view.container.querySelector('img')).toBeNull(), { timeout: 1500 });
    await view.rerender({ visible: true });
    const restored = view.container.querySelector('img');
    expect(restored).not.toBeNull();
    expect(restored).not.toBe(original);
    expect(restored?.style.getPropertyValue('--drag-x')).toBe('');
  });

  it('includes headphones in the six margin drawings in mobile row order', () => {
    const { container } = render(MarginObjects, { props: { visible: true } });
    const images = Array.from(container.querySelectorAll('img'));

    expect(images.map((image) => image.getAttribute('src'))).toEqual([
      '/decorations/skateboard.svg',
      '/decorations/fidget-cube.svg',
      '/decorations/rubiks-cube.svg',
      '/decorations/electric-guitar.svg',
      '/decorations/keyboard.svg',
      '/decorations/headphones.svg',
    ]);
  });

  it('lets the browser defer offscreen decoration without any loading script', () => {
    const { container } = render(MarginObjects, { props: { visible: true } });

    for (const image of container.querySelectorAll('img')) {
      expect(image.getAttribute('loading')).toBe('lazy');
      expect(image.getAttribute('fetchpriority')).toBe('low');
      expect(image.getAttribute('decoding')).toBe('async');
      expect(image.getAttribute('width')).toBe('160');
      expect(image.getAttribute('height')).toBe('160');
      expect(image.getAttribute('alt')).toBe('');
      expect(image.getAttribute('draggable')).toBe('false');
      expect(image.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});
