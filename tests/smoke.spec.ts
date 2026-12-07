import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/**", async (route) => {
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({
        detail: "Not authenticated",
      }),
    });
  });
});

test("frontend application starts successfully", async ({ page }) => {
  const response = await page.goto("/");

  expect(response).not.toBeNull();

  expect(response?.ok()).toBeTruthy();

  await expect(page.locator("#root")).not.toBeEmpty();
});

test("customer login page is accessible", async ({ page }) => {
  await page.goto("/customer/login");

  await expect(page).toHaveURL(/\/customer\/login\/?$/);

  await expect(
    page.locator('input[type="password"]')
  ).toBeVisible();
});

test("customer registration page is accessible", async ({ page }) => {
  await page.goto("/customer/register");

  await expect(page).toHaveURL(/\/customer\/register\/?$/);

  await expect(
    page.locator('input[type="password"]').first()
  ).toBeVisible();
});