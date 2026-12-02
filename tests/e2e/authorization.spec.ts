
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Role-Based Authorization", () => {
  test("prevents support agents from accessing admin pages", async ({
    page,
  }) => {
    await loginAsAgent(page);

    await expect(page).toHaveURL(/\/agent\/dashboard\/?$/);

    await expect(
      page.getByRole("heading", {
        name: /Welcome back,/i,
      })
    ).toBeVisible();

    await page.goto("/admin/automation");

    await expect(page).toHaveURL(/\/unauthorized\/?$/);

    await expect(
      page.getByRole("heading", {
        name: "AI Automation Jobs",
        exact: true,
      })
    ).not.toBeVisible();
  });
});
