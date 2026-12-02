import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { OpeningComposition } from '..';

afterEach(cleanup);

describe('OpeningComposition', () => {
  it('keeps the composition in place without drawings by default', () => {
    const { container } = render(OpeningComposition);
    expect(container.querySelector('.intro-composition')).not.toBeNull();
    expect(container.querySelector('.opening-objects img')).toBeNull();
    expect(container.querySelectorAll('img')).toHaveLength(0);
  });

  it('uses the five preferred drawings around the introduction when visible', () => {
    const { container } = render(OpeningComposition, { props: { visible: true } });
    const images = Array.from(container.querySelectorAll('img'));

    expect(images.map((image) => image.getAttribute('src'))).toEqual([
      '/decorations/macbook.svg',
      '/decorations/dumbbell.svg',
      '/decorations/beagle.svg',
      '/decorations/brain.svg',
      '/decorations/headphones.svg',
    ]);
  });

  it('loads revealed drawings eagerly without competing at high priority', () => {
    const { container } = render(OpeningComposition, { props: { visible: true } });

    for (const image of container.querySelectorAll('img')) {
      expect(image.getAttribute('loading')).toBe('eager');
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
