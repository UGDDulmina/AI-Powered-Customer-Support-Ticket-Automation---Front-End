
import { expect, type Page } from "@playwright/test";

export async function loginAsAgent(page: Page) {
  const email = process.env.TEST_AGENT_EMAIL;
  const password = process.env.TEST_AGENT_PASSWORD;

  if (!email || !password) {
    throw new Error("Test agent credentials are missing.");
  }

  await page.goto("/login");

  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);

  // await page
  //   .getByRole("button", { name: /login|log in|sign in/i })
  //   .click();

  // await expect(page).toHaveURL(/\/agent\/dashboard\/?$/);

  await page.getByRole("button", {
  name: "Sign In",
    }).click();

    const error = page.getByRole("alert");

    try {
      await error.waitFor({
        state: "visible",
        timeout: 3000,
      });

      console.log("LOGIN ERROR:", await error.innerText());
    } catch {
      console.log("No login error alert appeared.");
    }

    console.log("CURRENT URL:", page.url());

    await expect(page).toHaveURL(/\/agent\/dashboard\/?$/);
}
