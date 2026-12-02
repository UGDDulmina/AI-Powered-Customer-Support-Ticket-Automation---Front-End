
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("API Error Handling", () => {
  test("displays an error when ticket loading fails", async ({
    page,
  }) => {
    await loginAsAgent(page);

    await page.route("**/api/v1/tickets**", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({
          detail: "Internal Server Error",
        }),
      });
    });

    await page.goto("/agent/tickets");

    await expect(
      page.getByRole("heading", {
        name: "My Tickets",
        exact: true,
      }).last()
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Unable to load tickets",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Try Again",
      })
    ).toBeVisible();
  });
});


test("recovers after a temporary ticket API failure", async ({
  page,
}) => {
  await loginAsAgent(page);

  let requestCount = 0;

  await page.route("**/api/v1/tickets**", async (route) => {
    const url = new URL(route.request().url());

    if (url.searchParams.get("limit") !== "10") {
      await route.continue();
      return;
    }

    requestCount++;

    if (requestCount === 1) {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({
          detail: "Internal Server Error",
        }),
      });
      return;
    }

    await route.continue();
  });

  await page.goto("/agent/tickets");

  await expect(
    page.getByRole("heading", {
      name: "Unable to load tickets",
    })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Try Again",
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Unable to load tickets",
    })
  ).toHaveCount(0);

  await expect(
    page.getByText(/Page 1 of \d+/)
  ).toBeVisible();

  expect(requestCount).toBeGreaterThanOrEqual(2);
});


test("handles a network failure when loading tickets", async ({
  page,
}) => {
  await loginAsAgent(page);

  await page.route("**/api/v1/tickets**", async (route) => {
    const url = new URL(route.request().url());

    if (
      route.request().method() === "GET" &&
      url.searchParams.get("limit") === "10"
    ) {
      await route.abort("failed");
      return;
    }

    await route.continue();
  });

  await page.goto("/agent/tickets");

  await expect(
    page.getByRole("heading", {
      name: "Unable to load tickets",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Try Again",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("main").getByRole("heading", {
      name: "My Tickets",
      exact: true,
    })
  ).toBeVisible();
});


test("handles an unresponsive ticket API", async ({ page }) => {
  await loginAsAgent(page);

  await page.route("**/api/v1/tickets**", async (route) => {
    const url = new URL(route.request().url());

    if (
      route.request().method() === "GET" &&
      url.searchParams.get("limit") === "10"
    ) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 5000);
      });

      await route.fulfill({
        status: 504,
        contentType: "application/json",
        body: JSON.stringify({
          detail: "Gateway Timeout",
        }),
      });

      return;
    }

    await route.continue();
  });

  await page.goto("/agent/tickets");

  await expect(
    page.getByRole("heading", {
      name: "Unable to load tickets",
    })
  ).toBeVisible({
    timeout: 15000,
  });

  await expect(
    page.getByRole("button", {
      name: "Try Again",
    })
  ).toBeVisible();
});
