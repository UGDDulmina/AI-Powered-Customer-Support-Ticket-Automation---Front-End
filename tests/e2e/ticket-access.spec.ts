
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Ticket Access Restrictions", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);
  });

  test("rejects an invalid ticket ID", async ({ page }) => {
    await page.goto("/agent/tickets/invalid");

    await expect(
      page.getByText("Invalid ticket or unauthorized access.")
    ).toBeVisible();

    await expect(
      page.getByRole("link", {
        name: "Back to My Tickets",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Customer Conversation",
      })
    ).not.toBeVisible();
  });

  test("rejects ticket ID zero", async ({ page }) => {
    await page.goto("/agent/tickets/0");

    await expect(
      page.getByText("Invalid ticket or unauthorized access.")
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Customer Conversation",
      })
    ).not.toBeVisible();
  });

  test("prevents access to another agent's ticket", async ({
    page,
  }) => {
    const ticketId = process.env.TEST_UNASSIGNED_TICKET_ID;

    if (!ticketId || !/^[1-9]\d*$/.test(ticketId)) {
      throw new Error(
        "TEST_UNASSIGNED_TICKET_ID must be a valid ticket ID."
      );
    }

    await page.goto(`/agent/tickets/${ticketId}`);

    await expect(
      page.getByRole("heading", {
        name: "Ticket Unavailable",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Customer Conversation",
      })
    ).not.toBeVisible();

    await expect(
        page.getByRole("link", {
            name: "Back to My Tickets",
        }).first()
        ).toBeVisible();
  });
});
