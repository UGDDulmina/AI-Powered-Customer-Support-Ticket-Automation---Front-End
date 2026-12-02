
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Ticket Status Update Recovery", () => {
  test("recovers after a failed status update", async ({
    page,
  }) => {
    const ticketId = process.env.TEST_TICKET_ID;

    if (!ticketId || !/^[1-9]\d*$/.test(ticketId)) {
      throw new Error("TEST_TICKET_ID must be a valid ticket ID.");
    }

    await loginAsAgent(page);

    const ticketPath = `/api/v1/tickets/${ticketId}`;
    const statusPath = `${ticketPath}/status`;

    const ticketResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === ticketPath &&
        response.request().method() === "GET" &&
        response.ok()
    );

    await page.goto(`/agent/tickets/${ticketId}`);

    const ticketResponse = await ticketResponsePromise;
    const originalTicket = await ticketResponse.json();

    const statusSelect = page.getByRole("combobox", {
      name: "Ticket status",
    });

    const updateButton = page.getByRole("button", {
      name: "Update Status",
      exact: true,
    });

    await expect(statusSelect).toBeVisible();

    const originalStatus = await statusSelect.inputValue();

    const nextStatus =
      originalStatus === "open" ? "in_progress" : "open";

    let patchAttempts = 0;

    await page.route(`**${statusPath}`, async (route) => {
      if (route.request().method() !== "PATCH") {
        await route.continue();
        return;
      }

      patchAttempts++;

      if (patchAttempts === 1) {
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({
            detail: "Internal Server Error",
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...originalTicket,
          status: nextStatus,
        }),
      });
    });

    await statusSelect.selectOption(nextStatus);

    await expect(updateButton).toBeEnabled();

    const failedResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === statusPath &&
        response.request().method() === "PATCH"
    );

    await updateButton.click();

    const failedResponse = await failedResponsePromise;

    expect(failedResponse.status()).toBe(500);

    await expect(updateButton).toBeEnabled();

    await expect(statusSelect).toHaveValue(nextStatus);

    const successResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === statusPath &&
        response.request().method() === "PATCH"
    );

    await updateButton.click();

    const successResponse = await successResponsePromise;

    expect(successResponse.status()).toBe(200);

    await expect(statusSelect).toHaveValue(nextStatus);

    await expect(updateButton).toBeDisabled();

    expect(patchAttempts).toBe(2);
  });
});
