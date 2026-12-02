import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/svelte";
import { tick } from "svelte";
import { BioDescription } from '..';
import { CITIES } from '$lib/cities';
import { treatmentFor } from '$lib/styles/__tests__/stylesheet';

function findLink(container: HTMLElement, text: string): HTMLAnchorElement {
  const link = Array.from(container.querySelectorAll("a")).find((candidate) =>
    candidate.textContent?.replace(/\s+/g, ' ').includes(text),
  );
  if (!link) throw new Error(`No link containing "${text}"`);
  return link as HTMLAnchorElement;
}

function tooltipFor(link: HTMLElement): HTMLElement {
  const id = link.getAttribute("aria-describedby");
  const tooltip = id ? document.getElementById(id) : null;
  if (!tooltip) throw new Error("Link has no tooltip");
  return tooltip;
}

function proseWithoutNotes(container: HTMLElement): string {
  const clone = container.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[role="tooltip"]').forEach((note) => note.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ");
}

describe("shared bio prose", () => {
  beforeEach(() => {
    // jsdom reports zero-sized boxes, which the note positioning must survive.
    Object.defineProperty(window, "innerWidth", {
      value: 1024,
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  describe("biography phrases", () => {
    function renderBio() {
      return render(BioDescription);
    }

    it.each([
      { text: 'placement at Amazon', id: 'amazon' },
      { text: 'LLMOps at MSD', id: 'msd' },
      { text: 'programming research assistant for CRIISP', id: 'criisp' },
    ])('forwards the original click and trigger for $id', async ({ text, id }) => {
      const onWorkJump = vi.fn();
      const { container } = render(BioDescription, { props: { onWorkJump } });
      const link = findLink(container, text);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, detail: 1 });

      await fireEvent(link, event);

      expect(onWorkJump).toHaveBeenCalledExactlyOnceWith(id, link, event);
      expect(onWorkJump.mock.calls[0][2]).toBe(event);
      expect(event.defaultPrevented).toBe(false);
      expect(link.getAttribute('href')).toBe(`#experience-${id}`);
    });

    it('uses the latest work-jump callback after the page updates it', async () => {
      const initialJump = vi.fn();
      const updatedJump = vi.fn();
      const { container, rerender } = render(BioDescription, { props: { onWorkJump: initialJump } });
      await rerender({ onWorkJump: updatedJump });
      const link = findLink(container, 'placement at Amazon');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 });

      await fireEvent(link, event);

      expect(initialJump).not.toHaveBeenCalled();
      expect(updatedJump).toHaveBeenCalledExactlyOnceWith('amazon', link, event);
      expect(event.defaultPrevented).toBe(false);
    });

    function findTrigger(container: HTMLElement, text: string): HTMLElement {
      const element = Array.from(
        container.querySelectorAll<HTMLElement>("[aria-describedby]"),
      ).find((candidate) => candidate.textContent?.includes(text));
      if (!element) throw new Error(`No trigger containing "${text}"`);
      return element;
    }

    it('shows age as whole years in the biography', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
      try {
        const { container } = renderBio();
        expect(proseWithoutNotes(container)).toContain("I'm a 21 year old software engineer");
      } finally {
        vi.useRealTimers();
      }
    });

    it("keeps the bio prose word for word", () => {
      const { container } = renderBio();
      const text = container.textContent ?? "";

      expect(text).toContain("year old software engineer");
      expect(text).toContain("years of experience");
      expect(text).toContain("8 different cities across 3 continents");
      expect(text).toContain("University of Bath");
    });

    it("keeps the phrases flush with the punctuation after them, cards or not", () => {
      const { container } = renderBio();
      const prose = proseWithoutNotes(container);

      expect(prose).toContain("placement at Amazon, and");
      expect(prose).toContain("3 continents, which");
      expect(prose).not.toMatch(/ [,.;:]/);
    });

    it("sends each named role to the entry further down the page", () => {
      const { container } = renderBio();

      expect(findLink(container, "placement at Amazon").getAttribute("href")).toBe(
        "#experience-amazon",
      );
      expect(findLink(container, "LLMOps at MSD").getAttribute("href")).toBe(
        "#experience-msd",
      );
      expect(
        findLink(
          container,
          "programming research assistant for CRIISP",
        ).getAttribute("href"),
      ).toBe("#experience-criisp");
    });

    it("marks only the three work links for persistent directional cues", () => {
      const { container } = renderBio();
      const links = container.querySelectorAll("a");

      expect(links).toHaveLength(4);
      for (const link of links) {
        expect(link.classList.contains("highlight-band")).toBe(true);
      }
      for (const text of ["placement at Amazon", "LLMOps at MSD", "programming research assistant for CRIISP"]) {
        expect(findLink(container, text).classList.contains("work-link")).toBe(true);
      }
      expect(container.querySelectorAll(".work-link")).toHaveLength(3);
      for (const note of container.querySelectorAll("[aria-describedby]")) {
        expect(note.classList.contains("work-link")).toBe(false);
      }
    });

    it("leaves the role links without a card, since the entry below says the same thing", async () => {
      const { container } = renderBio();
      const link = findLink(container, "placement at Amazon");

      expect(link.hasAttribute("aria-describedby")).toBe(false);

      await fireEvent.mouseEnter(link);
      await tick();

      const open = Array.from(
        container.querySelectorAll<HTMLElement>('[role="tooltip"]'),
      ).filter((card) => card.className.split(' ').includes('visible'));
      expect(open).toHaveLength(0);
    });

    it("contains only the biography paragraph", () => {
      const { container } = renderBio();
      expect(container.textContent).not.toContain("I'm deeply curious");
      expect(container.querySelectorAll("p")).toHaveLength(1);
    });

    it("marks the unchanged cities phrase as a page link without work-link cues", () => {
      const { container } = renderBio();
      const trigger = findLink(container, "8 different cities across 3 continents");

      expect(trigger.getAttribute("href")).toBe("/places");
      expect(trigger.textContent).toBe("8 different cities across 3 continents");
      expect(trigger.classList.contains("page-link")).toBe(true);
      expect(trigger.classList.contains("work-link")).toBe(false);
      expect(trigger.hasAttribute("role")).toBe(false);
    });

    it("names every city in the note, so the phrase still explains itself", async () => {
      const { container } = renderBio();
      const trigger = findTrigger(container, "8 different cities");

      await fireEvent.mouseEnter(trigger);
      await tick();

      const note = tooltipFor(trigger).textContent ?? "";
      for (const city of CITIES) {
        expect(note).toContain(city.name);
      }
    });

    it("opens no modal when the cities phrase is clicked", async () => {
      const { container } = renderBio();
      const link = findLink(container, "8 different cities");
      link.addEventListener('click', (event) => event.preventDefault(), { once: true });

      await fireEvent.click(link);
      await tick();

      expect(container.querySelector('[role="dialog"]')).toBeNull();
    });

    it("opens no modal when the experience phrase is clicked", async () => {
      const { container } = renderBio();

      await fireEvent.click(findTrigger(container, "years of experience"));
      await tick();

      expect(container.querySelector('[role="dialog"]')).toBeNull();
    });

    it("still previews the 2019 screenshot on hover", async () => {
      const { container } = renderBio();
      const trigger = findTrigger(container, "years of experience");

      await fireEvent.mouseEnter(trigger);
      await tick();

      const tooltip = tooltipFor(trigger);
      const image = tooltip.querySelector('img');
      if (!image) throw new Error('No screenshot rendered');
      expect(image.getAttribute('src')).toBe('/old-site.png');
      expect(image.getAttribute('alt')).toContain('first site');
      expect(image.getAttribute('width')).toBe('2048');
      expect(image.getAttribute('height')).toBe('1610');
      expect(tooltip.textContent).toContain('Old Site');
    });

    it("paints every phrase as a highlighter band", () => {
      const { container } = renderBio();
      const phrases = Array.from(
        container.querySelectorAll<HTMLElement>('a, span[tabindex="0"]'),
      );

      expect(phrases).toHaveLength(5);
      for (const trigger of phrases) {
        expect(treatmentFor(trigger)['background-color']).toBe('rgba(var(--band), var(--band-alpha))');
        expect(trigger.className).not.toContain("border-dotted");
      }
    });
  });

});
