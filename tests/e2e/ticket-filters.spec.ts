
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Agent Ticket Search and Filters", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);
    await page.goto("/agent/tickets");

    await expect(
      page.getByRole("main").getByRole("heading", {
        name: "My Tickets",
        exact: true,
      })
    ).toBeVisible();
  });

  test("searches tickets by subject", async ({ page }) => {
    const searchInput = page.getByRole("textbox", {
      name: "Search tickets",
    });

    await searchInput.fill("test this system");

    await expect(searchInput).toHaveValue("test this system");

    await expect(
      page.getByRole("button", {
        name: "Clear search",
      })
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Clear search",
    }).click();

    await expect(searchInput).toHaveValue("");
  });

  test("filters tickets by status", async ({ page }) => {
    const statusFilter = page.getByRole("combobox", {
      name: "Status",
    });

    await statusFilter.selectOption("open");

    await expect(statusFilter).toHaveValue("open");

    await expect(
      page.getByRole("button", {
        name: "Clear Filters",
      })
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Clear Filters",
    }).click();

    await expect(statusFilter).toHaveValue("all");
  });

  test("filters tickets by priority", async ({ page }) => {
    const priorityFilter = page.getByRole("combobox", {
      name: "Priority",
    });

    await priorityFilter.selectOption("high");

    await expect(priorityFilter).toHaveValue("high");

    await page.getByRole("button", {
      name: "Clear Filters",
    }).click();

    await expect(priorityFilter).toHaveValue("all");
  });

  test("resets multiple filters together", async ({ page }) => {
    const searchInput = page.getByRole("textbox", {
      name: "Search tickets",
    });

    const statusFilter = page.getByRole("combobox", {
      name: "Status",
    });

    const priorityFilter = page.getByRole("combobox", {
      name: "Priority",
    });

    await searchInput.fill("payment");
    await statusFilter.selectOption("in_progress");
    await priorityFilter.selectOption("urgent");

    await expect(searchInput).toHaveValue("payment");
    await expect(statusFilter).toHaveValue("in_progress");
    await expect(priorityFilter).toHaveValue("urgent");

    await page.getByRole("button", {
      name: "Clear Filters",
    }).click();

    await expect(searchInput).toHaveValue("");
    await expect(statusFilter).toHaveValue("all");
    await expect(priorityFilter).toHaveValue("all");
  });
});
