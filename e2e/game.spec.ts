import { expect, test } from "@playwright/test";

test.describe("NETAJI RUSH E2E Gameplay", () => {
  test("Desktop: Character select, Environment select, Endless gameplay, Pause/Resume, and 40s/Boss modes", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");

    // Main Menu visible
    await expect(page.getByTestId("main-menu")).toBeVisible();
    await expect(page.getByText("NETAJI")).toBeVisible();

    // Character Select
    await page.getByTestId("nav-characters").click();
    await expect(page.getByTestId("character-selector")).toBeVisible();
    await page.getByTestId("char-card-rahul").click();
    await page.getByRole("button", { name: "Back" }).click();

    // Environment Select
    await page.getByTestId("nav-environments").click();
    await expect(page.getByTestId("environment-selector")).toBeVisible();
    await page.getByTestId("env-card-mumbai").click();
    await page.getByRole("button", { name: "Back" }).click();

    // Start Endless Mode
    await page.getByTestId("play-button").click();
    await expect(page.getByTestId("hud-score")).toBeVisible();

    // Move & Kick
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await expect(page.getByTestId("hud-score")).not.toHaveText("0", {
      timeout: 8000,
    });
    const scoreText = await page.getByTestId("hud-score").textContent();
    const numericScore = Number((scoreText ?? "0").replace(/,/g, ""));
    expect(numericScore).toBeGreaterThan(0);

    // Pause & Resume
    await page.getByTestId("pause-button").click();
    await expect(page.getByTestId("pause-menu")).toBeVisible();
    await page.getByTestId("resume-button").click();
    await expect(page.getByTestId("pause-menu")).not.toBeVisible();

    // Return to menu via Pause -> Main Menu and test Boss Mode HUD
    await page.getByTestId("pause-button").click();
    await page.getByRole("button", { name: "MAIN MENU" }).click();
    await page.getByTestId("nav-modes").click();
    await page.getByTestId("mode-card-boss").click();
    await page.getByTestId("start-mode-button").click();
    await expect(page.getByTestId("boss-health-bar")).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Mobile viewport: renders responsive touch controls and executes actions", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByTestId("main-menu")).toBeVisible();
    await page.getByTestId("play-button").click();

    await expect(page.getByTestId("mobile-left")).toBeVisible();
    await expect(page.getByTestId("mobile-right")).toBeVisible();
    await expect(page.getByTestId("mobile-jump")).toBeVisible();
    await expect(page.getByTestId("mobile-kick")).toBeVisible();

    await page.getByTestId("mobile-left").click();
    await page.getByTestId("mobile-jump").click();
    await page.getByTestId("mobile-kick").click();
    await page.waitForTimeout(600);

    expect(pageErrors).toEqual([]);
  });
});
