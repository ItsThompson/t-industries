import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";
import PlacesPage from "./+page.svelte";
import { resetPageRoute, setPageRoute } from "$lib/__mocks__/app-stores";
import { installMapMeasurements } from "../../../components/places-map/__mocks__/browser";

beforeEach(() => {
  setPageRoute("/(canvas)/places");
  installMapMeasurements();
});
afterEach(() => {
  cleanup();
  resetPageRoute();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("canvas places route", () => {
  it("renders the places page with canonical metadata and a real link back", () => {
    const view = render(PlacesPage);
    expect(view.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(view.getByRole("heading", { level: 1 }).textContent).toBe(
      "Places I’ve Called Home",
    );
    expect(
      view.getByRole("link", { name: "← The canvas" }).getAttribute("href"),
    ).toBe("/");
    expect(
      document.head
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href"),
    ).toBe("https://thompsontong.com/places");
    expect(document.title).toBe("Places Lived | Thompson Tong");
    expect(
      document.head
        .querySelector('meta[name="description"]')
        ?.getAttribute("content"),
    ).toContain("United Kingdom");
  });
});
