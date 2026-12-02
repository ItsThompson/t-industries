import { expect, test, type Page } from "@playwright/test";
import { RND_API_ENDPOINT } from "../../src/lib/current-interests/constants";

async function changeMotionPreference(
  page: Page,
  reducedMotion: "reduce" | "no-preference",
) {
  const change = await page.evaluateHandle(() => {
    const state = { received: false };
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
      "change",
      () => {
        state.received = true;
      },
      { once: true },
    );
    return state;
  });
  await page.emulateMedia({ reducedMotion });
  await expect
    .poll(() => change.evaluate((state) => state.received))
    .toBe(true);
  await change.dispose();
}

test.beforeEach(async ({ page }) => {
  await page.route(RND_API_ENDPOINT, (route) =>
    route.fulfill({ json: ["Design systems", "Learning science"] }),
  );
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("name toggles all ten drawings with native keyboard controls and resets on reload", async ({
  page,
}) => {
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  const objects = page.locator(".decoration");
  await expect(objects).toHaveCount(0);
  await expect(page.getByText("click me", { exact: true })).toBeVisible();
  const initialHeading = await toggle.boundingBox();

  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(objects).toHaveCount(10);
  await expect(page.getByText("click me", { exact: true })).toHaveCount(0);
  await expect
    .poll(() =>
      objects.first().evaluate((image) => image.getAnimations().length),
    )
    .toBe(0);
  expect(await toggle.boundingBox()).toEqual(initialHeading);
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(objects).toHaveCount(0);
  await expect(page.getByText("click me", { exact: true })).toHaveCount(0);
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(objects).toHaveCount(10);
  await page.reload();
  await expect(objects).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("click me", { exact: true })).toBeVisible();
});

for (const destination of [
  { name: "View all experience", heading: "Experience" },
  { name: /different cities across/, heading: "Places I’ve Called Home" },
  { name: "global perspective", heading: "Ethos" },
]) {
  test(`navigation to ${destination.heading} skips decoration exit animations`, async ({
    page,
  }) => {
    await page
      .getByRole("button", { name: "Thompson Tong", exact: true })
      .click();
    await expect(page.locator(".decoration")).toHaveCount(10);
    await expect
      .poll(() =>
        page
          .locator(".decoration")
          .evaluateAll(
            (images) => images.flatMap((image) => image.getAnimations()).length,
          ),
      )
      .toBe(0);

    const exits = await page.evaluateHandle(() => {
      const started: string[] = [];
      for (const image of document.querySelectorAll(".decoration")) {
        image.addEventListener("outrostart", () =>
          started.push(image.getAttribute("src") ?? ""),
        );
      }
      return started;
    });
    await page
      .getByRole("link", { name: destination.name, exact: true })
      .click();
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: destination.heading,
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator(".home-content")).toHaveCount(0);
    expect(await exits.jsonValue()).toEqual([]);
    await exits.dispose();
  });
}

for (const phase of ["reveal", "hide"]) {
  test(`navigation skips an unfinished decoration ${phase}`, async ({
    page,
  }) => {
    const toggle = page.getByRole("button", {
      name: "Thompson Tong",
      exact: true,
    });
    if (phase === "hide") {
      await toggle.click();
      await expect
        .poll(() =>
          page
            .locator(".decoration")
            .evaluateAll(
              (images) =>
                images.flatMap((image) => image.getAnimations()).length,
            ),
        )
        .toBe(0);
    }

    // Hold transition frames so navigation cannot pass by waiting for an animation to finish.
    await page.clock.install();
    await page.clock.pauseAt(new Date());
    await toggle.dispatchEvent("click");
    await page
      .getByRole("link", { name: "View all experience", exact: true })
      .dispatchEvent("click");
    await expect(
      page.getByRole("heading", { level: 1, name: "Experience", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".home-content")).toHaveCount(0);
  });
}

for (const group of ["opening-objects", "margin-objects"]) {
  test(`${group} grow in a stagger, overshoot, and jiggle without clipping`, async ({
    page,
  }) => {
    const toggle = page.getByRole("button", {
      name: "Thompson Tong",
      exact: true,
    });
    const row = page.locator(`.${group}`);
    await toggle.click();
    const samples = await row.evaluate((element) => {
      const images = [...element.querySelectorAll("img")];
      const animations = images.map((image) => image.getAnimations()[0]);
      if (animations.some((animation) => !animation))
        throw new Error("Missing reveal animation");
      for (const animation of [...animations, ...element.getAnimations()]) {
        animation.pause();
        animation.currentTime = 100;
      }
      const firstTransform = getComputedStyle(images[0]).transform;
      const lastTransform = getComputedStyle(images[images.length - 1]).transform;
      const rowHeight = element.getBoundingClientRect().height;
      const finalHeight = images[0].getBoundingClientRect().width;
      for (const animation of animations) animation.currentTime = 400;
      const middle = getComputedStyle(images[0]);
      const matrix = new DOMMatrix(middle.transform);
      const result = {
        firstScale: Math.hypot(
          new DOMMatrix(firstTransform).a,
          new DOMMatrix(firstTransform).b,
        ),
        lastScale: Math.hypot(
          new DOMMatrix(lastTransform).a,
          new DOMMatrix(lastTransform).b,
        ),
        overshoot: Math.hypot(matrix.a, matrix.b),
        jiggle: Number.parseFloat(middle.rotate),
        rowHeight,
        finalHeight,
        isRow: getComputedStyle(element).position === "static",
      };
      for (const animation of [...animations, ...element.getAnimations()])
        animation.play();
      return result;
    });
    expect(samples.firstScale).toBeGreaterThan(samples.lastScale);
    expect(samples.lastScale).toBeLessThan(0.01);
    expect(samples.overshoot).toBeGreaterThan(1);
    expect(Math.abs(samples.jiggle)).toBeGreaterThan(0.1);
    if (samples.isRow) {
      expect(samples.rowHeight).toBeGreaterThan(0);
      expect(samples.rowHeight).toBeLessThan(samples.finalHeight);
    }
  });
}

test("rapid toggles reverse the current reveal and exit without duplicating drawings", async ({
  page,
}) => {
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  const objects = page.locator(".decoration");
  await toggle.click();
  await expect(objects).toHaveCount(10);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(objects).toHaveCount(10);
  await expect
    .poll(() =>
      objects.last().evaluate((image) => image.getAnimations().length),
    )
    .toBe(0);
  await expect(objects.first()).toBeVisible();
  await toggle.click();
  await expect(objects).toHaveCount(0);
});

test("hidden mobile drawings take no space and hiding restores the Work position", async ({
  page,
}) => {
  test.skip(
    page.viewportSize()!.width > 1080,
    "The desktop drawings sit outside the text column",
  );
  const work = page.getByRole("heading", { name: "Work", exact: true });
  const initialTop = await work.evaluate(
    (element) => element.getBoundingClientRect().top + window.scrollY,
  );
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  await toggle.click();
  await expect
    .poll(() =>
      page
        .locator(".margin-objects")
        .evaluate((element) => element.getAnimations().length),
    )
    .toBe(0);
  const expandedTop = await work.evaluate(
    (element) => element.getBoundingClientRect().top + window.scrollY,
  );
  expect(expandedTop).toBeGreaterThan(initialTop + 30);
  const row = page.locator(".margin-objects");
  const expandedHeight = await row.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  await toggle.click();
  const collapseSample = await row.evaluate((element) => {
    const animations = element.getAnimations();
    if (!animations.length) throw new Error("Missing row collapse animation");
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 400;
    }
    const height = element.getBoundingClientRect().height;
    for (const animation of animations) animation.play();
    return { height, overflow: getComputedStyle(element).overflow };
  });
  expect(collapseSample.height).toBeGreaterThan(0);
  expect(collapseSample.height).toBeLessThan(expandedHeight);
  expect(collapseSample.overflow).toBe("visible");
  await expect(page.locator(".margin-objects img")).toHaveCount(0);
  await expect(row).toHaveCSS("height", "0px");
  await expect(row).toHaveCSS("margin-top", "0px");
  expect(
    await work.evaluate(
      (element) => element.getBoundingClientRect().top + window.scrollY,
    ),
  ).toBeCloseTo(initialTop, 0);
});

for (const drawing of [
  ".margin-objects .skateboard",
  ".opening-objects .macbook",
]) {
  test(`a complete hide resets ${drawing} to its original position`, async ({
    page,
  }) => {
    test.skip(page.viewportSize()!.width <= 1080, "Dragging is desktop-only");
    const toggle = page.getByRole("button", {
      name: "Thompson Tong",
      exact: true,
    });
    await toggle.click();
    const decoration = page.locator(drawing);
    await expect
      .poll(() => decoration.evaluate((image) => image.getAnimations().length))
      .toBe(0);
    const original = await decoration.boundingBox();
    if (!original) throw new Error("Drawing is missing");
    await page.mouse.move(
      original.x + original.width / 2,
      original.y + original.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      original.x + original.width / 2 + 60,
      original.y + original.height / 2 + 20,
      { steps: 8 },
    );
    await page.mouse.up();
    await expect
      .poll(() =>
        decoration.evaluate((image) =>
          Number.parseFloat(
            (image as HTMLElement).style.getPropertyValue("--drag-x"),
          ),
        ),
      )
      .toBeGreaterThan(40);
    await toggle.click();
    await expect(decoration).toHaveCount(0);
    await toggle.click();
    await expect
      .poll(() => decoration.evaluate((image) => image.getAnimations().length))
      .toBe(0);
    const restored = await decoration.boundingBox();
    if (!restored) throw new Error("Drawing is missing after reveal");
    expect(restored.x).toBeCloseTo(original.x, 0);
    expect(restored.y).toBeCloseTo(original.y, 0);
  });
}

test("enabling reduced motion after reveal makes hiding immediate", async ({
  page,
}) => {
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  const objects = page.locator(".decoration");
  await toggle.click();
  await expect(objects).toHaveCount(10);
  await expect
    .poll(() =>
      objects.evaluateAll(
        (images) => images.flatMap((image) => image.getAnimations()).length,
      ),
    )
    .toBe(0);

  await changeMotionPreference(page, "reduce");
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await toggle.dispatchEvent("click");
  await page.clock.runFor(32);
  await expect(objects).toHaveCount(0);
});

for (const phase of ["reveal", "hide"]) {
  test(`enabling reduced motion settles an unfinished ${phase}`, async ({
    page,
  }) => {
    const toggle = page.getByRole("button", {
      name: "Thompson Tong",
      exact: true,
    });
    const objects = page.locator(".decoration");
    if (phase === "hide") {
      await toggle.click();
      await expect(objects).toHaveCount(10);
      await expect
        .poll(() =>
          objects.evaluateAll(
            (images) => images.flatMap((image) => image.getAnimations()).length,
          ),
        )
        .toBe(0);
    }

    await page.clock.install();
    await page.clock.pauseAt(new Date());
    await toggle.dispatchEvent("click");
    const activeAnimations = await objects.evaluateAll((images) => {
      const animations = images.flatMap((image) => image.getAnimations());
      for (const animation of animations) animation.pause();
      return animations.length;
    });
    expect(activeAnimations).toBe(10);
    await changeMotionPreference(page, "reduce");
    await page.clock.runFor(32);

    await expect(objects).toHaveCount(phase === "reveal" ? 10 : 0);
    expect(
      await objects.evaluateAll(
        (images) => images.flatMap((image) => image.getAnimations()).length,
      ),
    ).toBe(0);
    await expect(toggle).toHaveAttribute(
      "aria-pressed",
      String(phase === "reveal"),
    );
    if (phase === "reveal") {
      for (const image of await objects.all()) {
        await expect(image).toHaveCSS("opacity", "1");
      }
    }
  });
}

test("disabling reduced motion restores animations for existing drawings", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  const objects = page.locator(".decoration");
  await toggle.click();
  await expect(objects).toHaveCount(10);
  await changeMotionPreference(page, "no-preference");
  await expect
    .poll(() =>
      objects.evaluateAll(
        (images) => images.flatMap((image) => image.getAnimations()).length,
      ),
    )
    .toBe(0);

  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await toggle.dispatchEvent("click");
  await page.clock.runFor(32);
  await expect(objects).toHaveCount(10);
  expect(
    await objects.evaluateAll((images) =>
      images.every((image) => image.getAnimations().length > 0),
    ),
  ).toBe(true);
  await page.clock.runFor(800);
  await expect(objects).toHaveCount(0);
});

test("reduced motion reveals and hides without scale, rotation, or layout animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const toggle = page.getByRole("button", {
    name: "Thompson Tong",
    exact: true,
  });
  await toggle.click();
  await expect(page.locator(".decoration")).toHaveCount(10);
  await expect
    .poll(() =>
      page
        .locator(".intro-composition, .margin-objects")
        .evaluateAll(
          (elements) =>
            elements
              .flatMap((element) => element.getAnimations({ subtree: true }))
              .filter((animation) => animation.playState === "running").length,
        ),
    )
    .toBe(0);
  await toggle.click();
  await expect(page.locator(".decoration")).toHaveCount(0);
});
