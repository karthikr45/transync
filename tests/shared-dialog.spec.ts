import { test, expect, type Page } from "@playwright/test";
async function patient(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("tc_kind", "end-user");
    localStorage.setItem("tc_at", "patient-test-token");
    localStorage.setItem("tc_rt", "patient-test-refresh");
    localStorage.setItem(
      "tc_user",
      JSON.stringify({
        _id: "patient-1",
        email: "patient@example.test",
        firstName: "Test",
        lastName: "Patient",
        deviceId: "D1",
        token: "patient-test-token",
        refreshToken: "patient-test-refresh",
      }),
    );
  });
  await page.route("**/home-care/shares/mine", (route) => route.fulfill({ json: { shares: [] } }));
  await page.route("**/home-care/share-recipients*", (route) =>
    route.fulfill({ json: { recipients: [] } }),
  );
}
test("shared patient dialog contains keyboard focus, closes on Escape and restores its trigger", async ({
  page,
}) => {
  await patient(page);
  await page.goto("/patient/sharing");
  const trigger = page.getByRole("button", { name: /invite/i });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Invite recipient" });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test("shared dialog fits a mobile viewport and labels its controls", async ({ page }) => {
  await patient(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/patient/sharing");
  await page.getByRole("button", { name: /invite/i }).click();
  const dialog = page.getByRole("dialog", { name: "Invite recipient" });
  await expect(dialog.getByLabel("Recipient type", { exact: true })).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/shared-dialog-mobile.png" });
});
