import { expect, test, type Page } from "@playwright/test";

async function expectNoPageOverflow(page: Page): Promise<void> {
  const width = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(width.page).toBeLessThanOrEqual(width.viewport);
}

test("theme follows the system until the learner saves a choice", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const darkBackground = await page
    .locator("html")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(
    await page
      .locator("html")
      .evaluate((element) => getComputedStyle(element).backgroundColor),
  ).not.toBe(darkBackground);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("dark appearance preserves the lesson and fits desktop and narrow screens", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
  await page.screenshot({ path: ".artifacts\\dark-home.png", fullPage: true });
  await page.goto("/#/mission/pricing/attempt");
  const hint = page.locator(".hint").first();
  await hint.locator("summary").click();
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(hint.locator("p")).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeFocused();
  await page
    .getByRole("navigation", { name: "Mission stages" })
    .getByRole("link", { name: /Compare designs/ })
    .click();
  await page.screenshot({ path: ".artifacts\\dark-reader.png", fullPage: true });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.reload();
  await expectNoPageOverflow(page);
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
  await page.screenshot({ path: ".artifacts\\dark-mobile-reader.png", fullPage: true });
});

test("a learner can practice, compare, and record their own completion", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(page.locator(".mission-card")).toHaveCount(6);
  await page.screenshot({ path: ".artifacts\\desktop-home.png", fullPage: true });

  await page.getByRole("link", { name: /Begin your first mission/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pricing rules");
  await expect(page.getByRole("main")).not.toContainText("Strategy");

  const stages = page.getByRole("navigation", { name: "Mission stages" });
  await stages.getByRole("link", { name: /Your attempt/ }).click();
  const hint = page.locator(".hint").first();
  await expect(hint.locator("p")).not.toBeVisible();
  await hint.locator("summary").click();
  await expect(hint.locator("p")).toBeVisible();

  await stages.getByRole("link", { name: /The twist/ }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "The discounts now stack",
  );
  await stages.getByRole("link", { name: /Compare designs/ }).click();
  await expect(page.getByRole("button", { name: "Python", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "TypeScript", exact: true }).click();
  await expect(page.locator("#reference-source")).toContainText("export function quote");
  const displayedSource = await page.locator("#reference-source").textContent();
  await page.getByRole("button", { name: "Copy code", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("TypeScript code copied");
  const clipboardSource = await page.evaluate(async () =>
    (await navigator.clipboard.readText()).replace(/\r\n?/g, "\n"),
  );
  expect(clipboardSource).toBe(displayedSource);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: ".artifacts\\desktop-reference.png", fullPage: true });

  await stages.getByRole("link", { name: /Make your case/ }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Mark complete", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await expect(page.getByRole("button", { name: "Mark incomplete" })).toBeVisible();
  await page.getByRole("link", { name: "All missions", exact: true }).click();
  await expect(page.locator("[data-progress-count]")).toHaveText("1 of 6");
  await expect(page.locator(".next-mission")).toHaveAttribute(
    "href",
    "#/mission/importer/problem",
  );
});

test("an unfinished mission resumes at the learner's last visited stage", async ({
  page,
}) => {
  await page.goto("/#/mission/history/compare");
  await page.getByRole("link", { name: "All missions", exact: true }).click();
  await expect(page.locator(".next-mission")).toHaveAttribute(
    "href",
    "#/mission/history/compare",
  );
  await page.locator(".next-mission").click();
  await page.getByRole("button", { name: "TypeScript", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Mission stages" })
    .getByRole("link", { name: /The twist/ })
    .click();
  await page.getByRole("link", { name: "All missions", exact: true }).click();
  await expect(page.locator(".next-mission")).toHaveAttribute(
    "href",
    "#/mission/history/twist",
  );
  await page.locator(".next-mission").click();
  await page.reload();
  await expect(page).toHaveURL(/#\/mission\/history\/twist$/);
  await page
    .getByRole("navigation", { name: "Mission stages" })
    .getByRole("link", { name: /Compare designs/ })
    .click();
  await expect(
    page.getByRole("button", { name: "TypeScript", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("unavailable mission links lead to an explicit recovery view", async ({ page }) => {
  for (const route of ["/#/mission/missing/problem", "/#/mission/pricing/missing"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mission not found");
    await page.getByRole("link", { name: /Return to missions/ }).click();
    await expect(page.locator(".mission-card")).toHaveCount(6);
  }
});

test("the keyboard skip link focuses the lesson without replacing its route", async ({
  page,
}) => {
  await page.goto("/#/mission/pricing/problem");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page).toHaveURL(/#\/mission\/pricing\/problem$/);
});

for (const width of [390, 320]) {
  test(`the reader keeps content and the active stage reachable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expectNoPageOverflow(page);
    await page.screenshot({
      path: `.artifacts\\mobile-${width}-home.png`,
      fullPage: true,
    });

    await page.goto("/#/mission/pricing/compare");
    await page.getByRole("button", { name: "TypeScript", exact: true }).click();
    await expectNoPageOverflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `.artifacts\\mobile-${width}-reference.png`,
      fullPage: true,
    });

    const navigation = page.getByRole("navigation", { name: "Mission stages" });
    await navigation.getByRole("link", { name: /Make your case/ }).click();
    await expect(page.getByRole("heading", { level: 2 })).toHaveText("Make your case");
    const selected = await navigation.locator('[aria-current="step"]').boundingBox();
    const container = await navigation.boundingBox();
    if (!selected || !container)
      throw new Error("The mission stage navigation is hidden");
    expect(selected.x).toBeGreaterThanOrEqual(container.x - 1);
    expect(selected.x + selected.width).toBeLessThanOrEqual(
      container.x + container.width + 1,
    );
    await expectNoPageOverflow(page);
  });
}
