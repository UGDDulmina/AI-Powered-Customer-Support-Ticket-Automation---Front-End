
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

const createTicket = (id: number, agent_id: number) => ({
  id,
  subject: `Pagination Test Ticket ${id}`,
  status: "open",
  priority: "low",
  customer_id: 1,
  assigned_agent_id: agent_id,
  category: "general",
  description: `Test ticket ${id}`,
  created_at: "2026-12-02T09:00:00",
  updated_at: "2026-12-02T09:00:00",
});

test.describe("Agent Ticket Pagination", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);
  });

  test("navigates between ticket pages", async ({ page }) => {
    const requestedPages: number[] = [];

    await page.route("**/api/v1/tickets**", async (route) => {
      const url = new URL(route.request().url());

      if (route.request().method() !== "GET") {
        await route.continue();
        return;
      }

      const pageNumber = Number(
        url.searchParams.get("page") ?? "1"
      );

      const limit = Number(
        url.searchParams.get("limit") ?? "10"
      );

      const agentId = Number(url.searchParams.get("assigned_agent_id"));

      if (!Number.isSafeInteger(agentId) || agentId <= 0) {
        throw new Error("Missing valid assigned agent ID in ticket request.");
      }

      if (limit === 1) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            items: [createTicket(1, agentId)],
            total: 25,
            page: 1,
            limit: 1,
            total_pages: 25,
            has_next: true,
            has_previous: false,
          }),
        });

        return;
      }

      requestedPages.push(pageNumber);

      const start = (pageNumber - 1) * limit + 1;
      const end = Math.min(start + limit - 1, 25);

      const tickets = Array.from(
        { length: Math.max(0, end - start + 1) },
        (_, index) => createTicket(start + index, agentId)
      );

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: tickets,
          total: 25,
          page: pageNumber,
          limit,
          total_pages: 3,
          has_next: pageNumber < 3,
          has_previous: pageNumber > 1,
        }),
      });
    });

    await page.goto("/agent/tickets");

    const previousButton = page.getByRole("button", {
      name: "Previous page",
    });

    const nextButton = page.getByRole("button", {
      name: "Next page",
    });

    await expect(
      page.getByText("Page 1 of 3")
    ).toBeVisible();

    await expect(previousButton).toBeDisabled();
    await expect(nextButton).toBeEnabled();

    await nextButton.click();

    await expect(
      page.getByText("Page 2 of 3")
    ).toBeVisible();

    await expect(previousButton).toBeEnabled();
    await expect(nextButton).toBeEnabled();

    await nextButton.click();

    await expect(
      page.getByText("Page 3 of 3")
    ).toBeVisible();

    await expect(nextButton).toBeDisabled();

    await previousButton.click();

    await expect(
      page.getByText("Page 2 of 3")
    ).toBeVisible();

    expect(requestedPages).toContain(1);
    expect(requestedPages).toContain(2);
    expect(requestedPages).toContain(3);
  });
});
