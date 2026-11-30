import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { base } from '$app/paths';
import { experiences } from '$lib/experiences';
import { illustrationFor } from '$lib/experience-timeline';
import ExperienceTimeline from './ExperienceTimeline.svelte';

vi.mock('$app/paths', () => ({ base: '/preview' }));
afterEach(cleanup);

const assets = import.meta.glob<string>('/static/experience-art/**/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

describe('experience drawing assets', () => {
  it('references every standalone asset with the deployment base and keeps drawings decorative', () => {
    const view = render(ExperienceTimeline);
    const images = Array.from(view.container.querySelectorAll('img'));
    const sources = images.map((image) => image.getAttribute('src')!);
    const assetSources = Object.keys(assets).map((path) => `${base}${path.replace('/static', '')}`);

    expect(images).toHaveLength(experiences.length * 2);
    expect([...new Set(sources)].sort()).toEqual(assetSources.sort());
    expect(view.container.querySelector('svg')).toBeNull();
    expect(view.queryAllByRole('img')).toHaveLength(0);
    for (const image of images) {
      expect(image.getAttribute('alt')).toBe('');
      expect(image.getAttribute('aria-hidden')).toBe('true');
      expect(image.getAttribute('draggable')).toBe('false');
      expect(image.getAttribute('src')).toMatch(/^\/preview\/experience-art\/(illustrations|doodles)\/.+\.svg$/);
    }
  });

  it.each(experiences)('preserves the artwork, dimensions, and ink for $company', (experience) => {
    const illustration = illustrationFor(experience.id);
    for (const [folder, viewBox] of [['illustrations', '0 0 80 80'], ['doodles', '0 0 180 100']]) {
      const source = assets[`/static/experience-art/${folder}/${illustration.kind}.svg`];
      expect(source).toBeDefined();
      const svg = new DOMParser().parseFromString(source, 'image/svg+xml');
      expect(svg.querySelector('parsererror')).toBeNull();
      expect(svg.documentElement.namespaceURI).toBe('http://www.w3.org/2000/svg');
      expect(svg.documentElement.getAttribute('viewBox')).toBe(viewBox);
      expect(svg.documentElement.getAttribute('color')).toBe(illustration.ink);
      expect(svg.querySelector('script, foreignObject, image, text, use')).toBeNull();
      expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
      expect(svg.querySelector('g')?.getAttribute('stroke')).toBe('currentColor');
    }
  });

  it('keeps the heart and paired music notes separate with opposite tilts', () => {
    const source = assets['/static/experience-art/illustrations/music-heart.svg'];
    expect(source).toBeDefined();
    const svg = new DOMParser().parseFromString(source, 'image/svg+xml');
    const heart = svg.querySelector('.heart');
    const music = svg.querySelector('.music-notes');
    expect(heart?.getAttribute('transform')).toBe('rotate(-12 20 46)');
    expect(music?.getAttribute('transform')).toBe('rotate(12 62 31)');
    expect(heart?.querySelectorAll('ellipse')).toHaveLength(0);
    expect(music?.querySelectorAll('ellipse')).toHaveLength(2);
  });

  it('keeps the role sketches distinct within each set and within a small asset budget', () => {
    expect(Object.keys(assets)).toHaveLength(10);
    for (const folder of ['illustrations', 'doodles']) {
      const drawings = Object.entries(assets).reduce<string[]>((paths, [path, source]) => {
        if (path.startsWith(`/static/experience-art/${folder}/`)) {
          const svg = new DOMParser().parseFromString(source, 'image/svg+xml');
          paths.push(Array.from(svg.querySelectorAll('path')).map((element) => element.getAttribute('d')).join(' '));
        }
        return paths;
      }, []);
      expect(drawings).toHaveLength(5);
      expect(new Set(drawings).size).toBe(drawings.length);
    }
    const totalBytes = Object.values(assets).reduce((total, source) => total + new TextEncoder().encode(source).byteLength, 0);
    expect(totalBytes).toBeLessThan(12_000);
  });
});
