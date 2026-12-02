
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Ticket Status API Integration", () => {
  test("updates ticket status using the correct API request", async ({
    page,
  }) => {
    const ticketId = process.env.TEST_TICKET_ID;

    if (!ticketId || !/^[1-9]\d*$/.test(ticketId)) {
      throw new Error("TEST_TICKET_ID must be a valid ticket ID.");
    }

    await loginAsAgent(page);

    const ticketUrl = `/api/v1/tickets/${ticketId}`;
    const statusUrl = `${ticketUrl}/status`;

    const ticketResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === ticketUrl &&
        response.request().method() === "GET" &&
        response.ok()
    );

    await page.goto(`/agent/tickets/${ticketId}`);

    const ticketResponse = await ticketResponsePromise;
    const originalTicket = await ticketResponse.json();

    await expect(
      page.getByRole("heading", {
        name: "Update Ticket Status",
        exact: true,
      })
    ).toBeVisible();

    const statusSelect = page.getByRole("combobox", {
      name: "Ticket status",
    });

    const updateButton = page.getByRole("button", {
      name: "Update Status",
      exact: true,
    });

    const originalStatus = await statusSelect.inputValue();

    const nextStatus =
      originalStatus === "open" ? "in_progress" : "open";

    const submittedStatuses: string[] = [];

    await page.route(`**${statusUrl}`, async (route) => {
      if (route.request().method() !== "PATCH") {
        await route.continue();
        return;
      }

      const payload = route.request().postDataJSON();

      submittedStatuses.push(payload.status);

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...originalTicket,
          status: payload.status,
        }),
      });
    });

    await statusSelect.selectOption(nextStatus);

    await expect(statusSelect).toHaveValue(nextStatus);

    await expect(updateButton).toBeEnabled();

    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === statusUrl &&
        response.request().method() === "PATCH"
    );

    await updateButton.click();

    const response = await responsePromise;

    expect(response.status()).toBe(200);

    expect(submittedStatuses).toEqual([nextStatus]);

    await expect(statusSelect).toHaveValue(nextStatus);

    await expect(updateButton).toBeDisabled();
  });
});
