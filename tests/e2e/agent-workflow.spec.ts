
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Support Agent Workflow", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);
  });

  test("displays dashboard statistics", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        name: /Welcome back,/i,
      })
    ).toBeVisible();
 

   await expect(
  page.getByText("Assigned Tickets", { exact: true })
).toBeVisible();


    await expect(
      page.getByRole("heading", {
        name: "Ticket Status Distribution",
      })
    ).toBeVisible();
  });

  test("displays ticket inbox", async ({ page }) => {
    await page.goto("/tickets");

    await expect(
      page
        .getByRole("main")
        .getByRole("heading", {
          name: "My Tickets",
          exact: true,
        })
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "Search tickets",
      })
    ).toBeVisible();
  });

  test("opens ticket details", async ({ page }) => {
  const ticketId = process.env.TEST_TICKET_ID;

  if (!ticketId) {
    throw new Error("TEST_TICKET_ID is missing.");
  }

  await page.goto(`/agent/tickets/${ticketId}`);

  await expect(page).toHaveURL(
    new RegExp(`/agent/tickets/${ticketId}/?$`)
  );

  await expect(
    page.getByRole("main").getByRole("heading", {
      name: "Customer Conversation",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("main").getByRole("heading", {
      name: "Update Ticket Status",
    })
  ).toBeVisible();
});

 test("displays AI reply assistant panel", async ({ page }) => {
  const ticketId = process.env.TEST_TICKET_ID;

  if (!ticketId) {
    throw new Error("TEST_TICKET_ID is missing.");
  }

  await page.goto(`/agent/tickets/${ticketId}`);

  await expect(page).toHaveURL(
    new RegExp(`/agent/tickets/${ticketId}/?$`)
  );

  const main = page.getByRole("main");

  await expect(
    main.getByRole("heading", {
      name: "AI Reply Assistant",
      exact: true,
    })
  ).toBeVisible();

  await expect(
    main.getByRole("button", {
      name: "Generate AI Reply",
      exact: true,
    })
  ).toBeVisible();
});
});


 