import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

const SWITCH = '[data-acp="reading-level"]';

/** Open the reading-level menu and pick a level by its visible label. */
async function setLevel(page: Page, label: string) {
  await page
    .locator(SWITCH)
    .getByRole("button", { name: /Reading level/ })
    .click();
  await page
    .locator(SWITCH)
    .getByRole("menuitemradio", { name: label })
    .click();
}

test.describe("Reading level switcher", () => {
  test("defaults to Human: exactly the human variants are visible", async ({
    page,
  }) => {
    await page.goto("/patterns/scoped-grant/");
    await expect(page.locator("html")).toHaveAttribute("data-level", "human");
    await expect(page.locator('[data-lvl="human"]').first()).toBeVisible();
    await expect(page.locator('[data-lvl="caveman"]').first()).toBeHidden();
    await expect(page.locator('[data-lvl="academic"]').first()).toBeHidden();
  });

  test("switching level swaps the visible copy", async ({ page }) => {
    await page.goto("/patterns/scoped-grant/");
    await setLevel(page, "Caveman");
    await expect(page.locator("html")).toHaveAttribute("data-level", "caveman");
    await expect(page.locator('[data-lvl="caveman"]').first()).toBeVisible();
    await expect(page.locator('[data-lvl="human"]').first()).toBeHidden();
  });

  test("level persists across navigation and reload", async ({ page }) => {
    await page.goto("/patterns/scoped-grant/");
    await setLevel(page, "Academic");

    await page
      .locator("header")
      .getByRole("link", { name: "Research", exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-level",
      "academic",
    );
    await expect(page.locator('[data-lvl="academic"]').first()).toBeVisible();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute(
      "data-level",
      "academic",
    );
    await expect(
      page.locator(SWITCH).getByRole("button", { name: /Reading level/ }),
    ).toHaveAccessibleName(/Academic/);
  });

  for (const level of ["Caveman", "Default", "Academic"] as const) {
    test(`no axe violations at ${level} level (including color contrast)`, async ({
      page,
    }) => {
      await page.goto("/patterns/scoped-grant/");
      await setLevel(page, level);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

for (const theme of ["light", "dark"]) {
  test(`mobile keyboard navigation and axe in ${theme} theme`, async ({page}) => {
    await page.setViewportSize({width:375,height:812});
    await page.goto("/");
    await page.locator('[data-acp="theme-switch"] select').selectOption(theme);
    await expect(page.locator('header').getByRole('link',{name:'Agent Consent Patterns home'})).toBeVisible();
    const trigger=page.locator(SWITCH).getByRole('button',{name:/Reading level/});
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio',{name:'Default',exact:true})).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitemradio',{name:'Academic',exact:true})).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('menuitemradio',{name:'Caveman',exact:true})).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio',{name:'Default',exact:true})).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
    expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('production Markdown discovery is served',async ({page,request})=>{
  await page.goto('/about/');
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]').first()).toHaveAttribute('href',/\.md$/);
  for(const path of ['/about.md','/library.md','/llms.txt','/llms-full.txt']) {
    const response=await request.get(path);
    expect(response.ok()).toBe(true);
    const body=await response.text();
    expect(body.length).toBeGreaterThan(200);
    expect(body).not.toContain('Link href=');
  }
});
