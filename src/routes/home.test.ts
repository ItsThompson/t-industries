import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/svelte';
import HomePage from './+page.svelte';
import { consumeEthosNavigation } from '../components/ethos-board/navigation-intent';
import { resetPageRoute, setPageRoute } from '$lib/__mocks__/app-stores';
import { ACCENTS } from '$lib/accents';
import { BIO_NAME } from '$lib/bio';
import { ETHOS_ITEMS } from '$lib/ethos';
import { highlights } from '$lib/experiences';
import type { PinnedProject } from '$lib/github';
import { hexToRgbTriplet, highlightBandColor } from '$lib/highlight-style';
import { resolvedTreatment, treatmentFor } from '$lib/styles/__tests__/stylesheet';
import { THEME_COLORS } from '$lib/theme';

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(['First topic', 'Second topic'])));
});
afterEach(() => vi.unstubAllGlobals());

function renderPage(projects: PinnedProject[] = []) {
  setPageRoute('/');
  return render(HomePage, { props: { data: { projects } } });
}

function workHeadings(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('article h3')).map(
    (heading) => heading.textContent ?? '',
  );
}

function ethosLinks(container: HTMLElement): HTMLAnchorElement[] {
  const ethosSection = Array.from(container.querySelectorAll('section')).find((section) =>
    section.textContent?.includes('Ethos'),
  );

  return Array.from(ethosSection?.querySelectorAll('a[href*="?highlight="]') ?? []);
}

describe('home', () => {
  beforeEach(() => {
    setPageRoute('/');
  });

  afterEach(() => {
    cleanup();
    window.location.hash = '';
    resetPageRoute();
    vi.restoreAllMocks();
  });

  it('uses one body treatment for the bio, projects, and ethos without changing labels', () => {
    const { container } = renderPage(PROJECTS);
    const paragraphs = Array.from(container.querySelectorAll('p')).filter((paragraph) =>
      paragraph.textContent?.includes("I'm a") || paragraph.textContent?.includes('I built') || paragraph.textContent?.includes('objective function'),
    );
    expect(paragraphs).toHaveLength(3);
    for (const paragraph of paragraphs) {
      expect(treatmentFor(paragraph)).toMatchObject({
        'font-size': '1.1875rem', 'font-weight': '300', 'line-height': '1.65',
      });
    }
    for (const label of container.querySelectorAll('section h2')) {
      expect(treatmentFor(label)).toMatchObject({
        'font-size': '10px', 'font-weight': '600', 'letter-spacing': '0.14em',
      });
    }
  });

  it('gives the page one h1 that names the person', () => {
    const { container } = renderPage();
    const headings = Array.from(container.querySelectorAll('h1'));

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toContain(BIO_NAME);
  });

  it('keeps the portrait above the greeting when decorations toggle', async () => {
    const { getByRole } = renderPage();
    const portrait = getByRole('img', { name: BIO_NAME });
    const heading = getByRole('heading', { level: 1 });
    const toggle = getByRole('button', { name: BIO_NAME });

    expect(portrait.getAttribute('src')).toBe('https://avatars.githubusercontent.com/itsthompson');
    expect(portrait.getAttribute('width')).toBe('120');
    expect(portrait.getAttribute('height')).toBe('120');
    expect(portrait.nextElementSibling).toBe(heading);
    expect(portrait.closest('[aria-hidden="true"]')).toBeNull();

    await fireEvent.click(toggle);
    expect(getByRole('img', { name: BIO_NAME })).toBe(portrait);
    await fireEvent.click(toggle);
    expect(getByRole('img', { name: BIO_NAME })).toBe(portrait);
  });

  it('renders the name as a highlighted toggle without a link or tooltip', () => {
    const { container, getByRole } = renderPage();
    const heading = container.querySelector('h1')!;
    const toggle = getByRole('button', { name: BIO_NAME });
    expect(heading.textContent).toContain(BIO_NAME);
    expect(heading.querySelector('a, [aria-describedby], [role="tooltip"]')).toBeNull();
    expect(heading.querySelector('.highlight-band')).toBe(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('.margin-objects img')).toBeNull();
    expect(container.querySelector('.opening-objects img')).toBeNull();
    expect(container.querySelector('[role="tooltip"]')?.textContent).not.toContain(BIO_NAME);
  });

  it('reveals both groups of drawings together on activation', async () => {
    const { container, getByRole } = renderPage(PROJECTS);
    const opening = container.querySelector('.intro-composition');
    expect(container.querySelectorAll('img[src*="/decorations/"]')).toHaveLength(0);
    const toggle = getByRole('button', { name: BIO_NAME });
    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const margins = container.querySelector('.margin-objects');
    const bio = projectSentence(container);
    const work = container.querySelector('section h2')?.parentElement;

    expect(opening?.querySelector('h1')?.textContent).toContain(BIO_NAME);
    expect(opening?.querySelectorAll('.decoration')).toHaveLength(4);
    expect(margins?.querySelectorAll('img')).toHaveLength(6);
    expect(margins?.querySelector('.headphones')).not.toBeNull();
    expect(container.querySelectorAll('img[src*="/decorations/"]')).toHaveLength(10);
    expect(bio?.compareDocumentPosition(margins!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(margins?.compareDocumentPosition(work!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('keeps the introduction and work usable when decorative images do not load', async () => {
    const { container, getByRole } = renderPage();
    await fireEvent.click(getByRole('button', { name: BIO_NAME }));
    for (const image of container.querySelectorAll('img[src*="/decorations/"]')) {
      await fireEvent.error(image);
    }

    expect(getByRole('heading', { level: 1 }).textContent).toContain(BIO_NAME);
    expect(getByRole('link', { name: 'View all experience' }).getAttribute('href')).toBe(
      '/experience',
    );
    expect(workHeadings(container)).toHaveLength(3);
  });

  it('puts current interests directly before projects without the curiosity paragraph', async () => {
    const { container, getByText } = renderPage(PROJECTS);
    await waitFor(() => expect(container.querySelectorAll('.current-interests li')).toHaveLength(2));
    const interests = getByText('My current interests include:').parentElement!;
    expect(interests.nextElementSibling).toBe(projectSentence(container));
    expect(Array.from(interests.querySelectorAll('li')).map((item) => item.textContent)).toEqual(['First topic', 'Second topic']);
    expect(container.textContent).not.toContain("I'm deeply curious");
    for (const role of highlights()) expect(container.textContent).toContain(role.highlightSummary);
  });

  it('shows interests even when there are no pinned projects', async () => {
    const view = renderPage();
    await view.findByText('My current interests include:');
    expect(view.container.querySelectorAll('.current-interests li')).toHaveLength(2);
  });

  it('greets the reader once, so the page does not say hello twice', () => {
    const { container } = renderPage();
    const text = container.textContent ?? '';

    expect(text.match(/Hi, my name is/g)).toHaveLength(1);
    expect(text).not.toContain("Hi, I'm");
  });

  it('lists the three work highlights in timeline order', () => {
    const { container } = renderPage();

    expect(workHeadings(container)).toEqual(
      highlights().map((experience) => experience.company),
    );
    expect(workHeadings(container)).toHaveLength(3);
  });

  it('anchors every work entry, so the bio can jump to it', () => {
    const { container } = renderPage();

    highlights().forEach((experience) => {
      expect(container.querySelector(`#experience-${experience.id}`)).toBeTruthy();
    });
  });

  it('narrows the column, so the gutter can hold the arrow', () => {
    const { container } = renderPage();
    const column = container.querySelector('.max-w-3xl');

    expect(column?.className).toContain('max-w-3xl');
    expect(column?.className).not.toContain('max-w-6xl');
  });

  it('marks the entry when the arrow cannot draw, keeping the fallback line', async () => {
    // jsdom reports zero rects, so the arrow can never draw and the page falls
    // back to the jump and the accent line.
    const { container } = renderPage();
    const phrase = Array.from(container.querySelectorAll('a')).find((link) =>
      link.getAttribute('href') === '#experience-msd',
    );
    if (!phrase) throw new Error('No work phrase rendered');

    await fireEvent.click(phrase);

    const msd = container.querySelector('#experience-msd');
    expect(msd?.className).toContain('marked');
    expect(container.querySelector('#experience-amazon')?.className).not.toContain('marked');
  });

  it('marks the deep-linked entry on mount, now that the marker is state', () => {
    window.location.hash = '#experience-amazon';

    const { container } = renderPage();

    expect(container.querySelector('#experience-amazon')?.className).toContain('marked');
    expect(container.querySelector('#experience-msd')?.className).not.toContain('marked');
  });

  it('links every work entry to the experience page for the rest', () => {
    const { container } = renderPage();
    const viewAll = Array.from(container.querySelectorAll('a')).find((link) =>
      link.textContent?.includes('View all experience'),
    );

    expect(viewAll?.getAttribute('href')).toBe('/experience');
  });

  it('links each ethos title to its row on the ethos page', () => {
    const { container } = renderPage();
    const links = ethosLinks(container);

    expect(links).toHaveLength(ETHOS_ITEMS.length);
    ETHOS_ITEMS.forEach((item) => {
      expect(
        links.some(
          (link) => link.getAttribute('href') === `/ethos?highlight=${item.id}`,
        ),
      ).toBe(true);
    });
  });

  it('paints every ethos link as a band, matching the other highlights', () => {
    const { container } = renderPage();

    ethosLinks(container).forEach((link) => {
      expect(treatmentFor(link)).toMatchObject({
        'background-color': 'rgba(var(--band), var(--band-alpha))',
        'box-decoration-break': 'clone', '-webkit-box-decoration-break': 'clone',
      });
      expect(treatmentFor(link, ':focus-visible')['outline-color']).toBe(THEME_COLORS.ink);
      expect(link.style.getPropertyValue('--band')).toBe(
        hexToRgbTriplet(highlightBandColor(ACCENTS.primary)),
      );
    });
  });

  it('underlines every ethos phrase without an arrow, keeping the places arrow unchanged', () => {
    const { container, getByRole } = renderPage();
    const places = getByRole('link', { name: '8 different cities across 3 continents' });

    expect(places.classList.contains('page-link')).toBe(true);
    expect(resolvedTreatment('.highlight-band.page-link::after').content).toBe("'\\2060\\00a0\\2192' / ''");
    for (const link of ethosLinks(container)) {
      expect(link.classList.contains('highlight-band')).toBe(true);
      expect(link.classList.contains('inline-link')).toBe(true);
      expect(link.classList.contains('page-link')).toBe(false);
      expect(link.classList.contains('work-link')).toBe(false);
      expect(resolvedTreatment('.highlight-band.inline-link')['text-decoration-line']).toBe('underline');
      expect(resolvedTreatment('.highlight-band.inline-link::after').content).toBeUndefined();
    }
  });

  it.each([
    { detail: 0, keyboard: true },
    { detail: 1, keyboard: false },
    { detail: 0, ctrlKey: true, keyboard: false },
    { detail: 0, metaKey: true, keyboard: false },
  ])('preserves native ethos navigation and focus intent for %j', async ({ keyboard, ...options }) => {
    const { container } = renderPage();

    for (const link of ethosLinks(container)) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...options });
      await fireEvent(link, event);

      expect(event.defaultPrevented).toBe(false);
      expect(consumeEthosNavigation(new URL(link.href))).toBe(keyboard);
      expect(consumeEthosNavigation(new URL(link.href))).toBe(false);
    }
  });

  it('shows a CTA card for each ethos phrase on hover and hides it when the pointer leaves', async () => {
    const { container } = renderPage();

    for (const link of ethosLinks(container)) {
      const card = document.getElementById(link.getAttribute('aria-describedby') ?? '');
      if (!card) throw new Error('Ethos link has no note card');

      expect(card.classList.contains('invisible')).toBe(true);
      await fireEvent.mouseEnter(link);

      expect(card.classList.contains('visible')).toBe(true);
      expect(card.querySelector('.note-label')?.textContent?.toLowerCase()).toBe(link.textContent);
      expect(card.querySelector('.note-copy')?.textContent).toBe('Click to read more.');
      expect(container.querySelectorAll('[role="tooltip"].visible')).toHaveLength(1);
      expect(card.querySelector('a, button')).toBeNull();

      await fireEvent.mouseLeave(link);
      expect(card.classList.contains('invisible')).toBe(true);
    }
  });

  it('shows ethos CTA cards on keyboard focus and dismisses them on Escape or blur', async () => {
    const { container } = renderPage();

    for (const link of ethosLinks(container)) {
      const card = document.getElementById(link.getAttribute('aria-describedby') ?? '');
      if (!card) throw new Error('Ethos link has no note card');

      await fireEvent.focus(link);
      expect(card.classList.contains('visible')).toBe(true);
      await fireEvent.keyDown(link, { key: 'Escape' });
      expect(card.classList.contains('invisible')).toBe(true);

      await fireEvent.focus(link);
      expect(card.classList.contains('visible')).toBe(true);
      await fireEvent.blur(link);
      expect(card.classList.contains('invisible')).toBe(true);
    }
  });

  it('reads the ethos titles as one sentence', () => {
    const { container } = renderPage();
    const titles = ETHOS_ITEMS.map((item) => item.title.toLowerCase());
    const sentence = Array.from(container.querySelectorAll('p')).find((paragraph) =>
      paragraph.textContent?.includes(titles[0]),
    );

    const prose = sentence?.cloneNode(true) as HTMLElement;
    for (const card of prose.querySelectorAll('[role="tooltip"]')) card.remove();

    expect(prose.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      `If I were to reduce my human experience to an optimization problem, my objective function would optimize for ${titles[0]}, ${titles[1]}, and ${titles[2]}.`,
    );
  });

  it('renders two named social links, so the row is usable without the marks', () => {
    const { container } = renderPage();
    const socials = Array.from(container.querySelectorAll('a[aria-label]'));

    expect(socials).toHaveLength(2);
    socials.forEach((link) => expect(link.getAttribute('aria-label')).toBeTruthy());
  });

  it('renders no site chrome, which is the point of the page', () => {
    const { container } = renderPage();

    expect(container.querySelector('footer')).toBeNull();
    expect(container.querySelector('nav')).toBeNull();
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('leaves the backdrop to the layout, so the ripples can sit under the text', () => {
    const { container } = renderPage();
    const wrapper = container.firstElementChild;

    expect(wrapper?.className).toContain('text-ink');
    expect(wrapper?.className).toContain('font-outfit');
    expect(wrapper?.className).not.toContain('bg-paper');
  });

  it('lays no grain of its own, since the layout owns the page backdrop', () => {
    const { container } = renderPage();

    expect(container.querySelector('.mix-blend-multiply')).toBeNull();
  });

  it('canonicalizes to the site root', () => {
    renderPage();

    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://thompsontong.com/');
  });
});

const PROJECTS: PinnedProject[] = [
  {
    name: 'pipes',
    githubUrl: 'https://github.com/ItsThompson/pipes',
    homepageUrl: 'https://pipes.dev',
  },
  {
    name: 'ledger',
    githubUrl: 'https://github.com/ItsThompson/ledger',
    homepageUrl: '',
  },
  {
    name: 'atlas',
    githubUrl: 'https://github.com/ItsThompson/atlas',
    homepageUrl: 'https://atlas.dev',
  },
];

function projectSentence(container: HTMLElement): HTMLParagraphElement | undefined {
  return Array.from(container.querySelectorAll('p')).find((paragraph) =>
    paragraph.textContent?.includes('I built'),
  );
}

function projectLinks(container: HTMLElement): HTMLAnchorElement[] {
  return Array.from(projectSentence(container)?.querySelectorAll('a') ?? []);
}

function spokenText(element: HTMLElement | undefined): string {
  if (!element) return '';

  const copy = element.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((decorative) => decorative.remove());

  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
}

describe('home projects line', () => {
  beforeEach(() => {
    setPageRoute('/');
  });

  afterEach(() => {
    cleanup();
    resetPageRoute();
    vi.restoreAllMocks();
  });

  it('reads the pinned projects as one sentence, in the pinned order', () => {
    const { container } = renderPage(PROJECTS);

    expect(spokenText(projectSentence(container))).toBe('I built pipes, ledger, and atlas.');
  });

  it('stands the sentence after the bio, so the page introduces the person first', () => {
    const { container } = renderPage(PROJECTS);
    const paragraphs = Array.from(container.querySelectorAll('p'));
    const bioIndex = paragraphs.findIndex((paragraph) =>
      paragraph.textContent?.includes("I'm a"),
    );
    const sentence = projectSentence(container);
    if (!sentence) throw new Error('No project sentence rendered');

    expect(paragraphs.indexOf(sentence)).toBeGreaterThan(bioIndex);
  });

  it('links each project to its homepage, or to its repository when it has none', () => {
    const { container } = renderPage(PROJECTS);

    expect(projectLinks(container).map((link) => link.getAttribute('href'))).toEqual([
      'https://pipes.dev',
      'https://github.com/ItsThompson/ledger',
      'https://atlas.dev',
    ]);
  });

  it('opens each project in a new tab, leaving the home page in place', () => {
    const { container } = renderPage(PROJECTS);

    projectLinks(container).forEach((link) => {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    });
  });

  it('underlines each project with an arrow, so it reads as leaving the site', () => {
    const { container } = renderPage(PROJECTS);

    projectLinks(container).forEach((link) => {
      expect(treatmentFor(link)['text-decoration-line']).toBe('underline');
      expect(treatmentFor(link)['background-color']).toBeUndefined();
      expect(link.querySelector('[aria-hidden="true"]')?.textContent).toBe('↗');
    });
  });

  it('drops the sentence when nothing is pinned, so the page never reads "I built ."', () => {
    const { container } = renderPage();

    expect(projectSentence(container)).toBeUndefined();
  });
});
