
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Agent Ticket Status", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);

    const ticketId = process.env.TEST_TICKET_ID;

    if (!ticketId || !/^[1-9]\d*$/.test(ticketId)) {
      throw new Error("TEST_TICKET_ID must be a valid ticket ID.");
    }

    await page.goto(`/agent/tickets/${ticketId}`);

    await expect(
      page.getByRole("main").getByRole("heading", {
        name: "Update Ticket Status",
        exact: true,
      })
    ).toBeVisible();
  });

  test("displays the current ticket status", async ({ page }) => {
    const statusSelect = page.getByRole("combobox", {
      name: "Ticket status",
    });

    await expect(statusSelect).toBeVisible();

    await expect(statusSelect).toHaveValue(
      /^(open|in_progress|resolved|closed)$/
    );
  });

  test("disables status update when unchanged", async ({ page }) => {
    const updateButton = page.getByRole("button", {
      name: "Update Status",
      exact: true,
    });

    await expect(updateButton).toBeDisabled();
  });

  test("enables status update when status changes", async ({
    page,
  }) => {
    const statusSelect = page.getByRole("combobox", {
      name: "Ticket status",
    });

    const updateButton = page.getByRole("button", {
      name: "Update Status",
      exact: true,
    });

    const originalStatus = await statusSelect.inputValue();

    const newStatus =
      originalStatus === "open" ? "in_progress" : "open";

    await statusSelect.selectOption(newStatus);

    await expect(statusSelect).toHaveValue(newStatus);

    await expect(updateButton).toBeEnabled();

    await statusSelect.selectOption(originalStatus);

    await expect(statusSelect).toHaveValue(originalStatus);

    await expect(updateButton).toBeDisabled();
  });
});
