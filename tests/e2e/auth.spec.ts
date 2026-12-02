
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Authentication", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("displays the login page", async ({ page }) => {
    await page.goto("/login");

    await expect(
      page.getByText("Sign in to your support account")
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Sign In",
      })
    ).toBeVisible();
  });

  test("redirects unauthenticated users to login", async ({
    page,
  }) => {
    await page.goto("/agent/dashboard");

    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test("agent can log in and log out", async ({ page }) => {
    await loginAsAgent(page);

    await expect(page).toHaveURL(
      /\/agent\/dashboard\/?$/
    );

    await expect(
      page.getByRole("button", {
        name: "Logout",
      })
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Logout",
    }).click();

    await expect(page).toHaveURL(/\/login\/?$/);

  
    await page.goto("/agent/dashboard");

    await expect(page).toHaveURL(/\/login\/?$/);
  });
});
