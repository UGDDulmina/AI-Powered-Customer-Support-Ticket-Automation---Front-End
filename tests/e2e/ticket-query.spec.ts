
import { test, expect } from "@playwright/test";
import { loginAsAgent } from "../helpers/auth";

test.describe("Agent Ticket API Queries", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAgent(page);
    await page.goto("/agent/tickets");

    await expect(
      page.getByRole("main").getByRole("heading", {
        name: "My Tickets",
        exact: true,
      })
    ).toBeVisible();

    await expect(
      page.getByText(/Page 1 of \d+/)
    ).toBeVisible();
  });

  test("sends the search parameter to the API", async ({
    page,
  }) => {
    const searchInput = page.getByRole("textbox", {
      name: "Search tickets",
    });

    const requestPromise = page.waitForRequest((request) => {
      const url = new URL(request.url());

      return (
        request.method() === "GET" &&
        url.pathname === "/api/v1/tickets" &&
        url.searchParams.get("search") === "test this system"
      );
    });

    await searchInput.fill("test this system");

    const request = await requestPromise;
    const url = new URL(request.url());

    expect(url.searchParams.get("search")).toBe(
      "test this system"
    );

    expect(url.searchParams.get("page")).toBe("1");

    await expect(searchInput).toHaveValue(
      "test this system"
    );
  });

  test("sends status and priority filters to the API", async ({
    page,
  }) => {
    const statusFilter = page.getByRole("combobox", {
      name: "Status",
    });

    const priorityFilter = page.getByRole("combobox", {
      name: "Priority",
    });

    const statusRequest = page.waitForRequest((request) => {
      const url = new URL(request.url());

      return (
        request.method() === "GET" &&
        url.pathname === "/api/v1/tickets" &&
        url.searchParams.get("status") === "open"
      );
    });

    await statusFilter.selectOption("open");

    await statusRequest;

    const priorityRequest = page.waitForRequest((request) => {
      const url = new URL(request.url());

      return (
        request.method() === "GET" &&
        url.pathname === "/api/v1/tickets" &&
        url.searchParams.get("status") === "open" &&
        url.searchParams.get("priority") === "high"
      );
    });

    await priorityFilter.selectOption("high");

    const request = await priorityRequest;
    const url = new URL(request.url());

    expect(url.searchParams.get("status")).toBe("open");
    expect(url.searchParams.get("priority")).toBe("high");

    await expect(statusFilter).toHaveValue("open");
    await expect(priorityFilter).toHaveValue("high");
  });

  test("debounces ticket search requests", async ({ page }) => {
    const searchInput = page.getByRole("textbox", {
      name: "Search tickets",
    });

    const searchRequests: string[] = [];

    const onRequest = (request: {
      url: () => string;
      method: () => string;
    }) => {
      const url = new URL(request.url());

      if (
        request.method() === "GET" &&
        url.pathname === "/api/v1/tickets" &&
        url.searchParams.has("search")
      ) {
        searchRequests.push(
          url.searchParams.get("search") ?? ""
        );
      }
    };

    page.on("request", onRequest);

    try {
      const finalRequest = page.waitForRequest((request) => {
        const url = new URL(request.url());

        return (
          request.method() === "GET" &&
          url.pathname === "/api/v1/tickets" &&
          url.searchParams.get("search") === "payment"
        );
      });

      await searchInput.fill("pay");
      await searchInput.fill("paym");
      await searchInput.fill("payment");

      await finalRequest;

      await expect(searchInput).toHaveValue("payment");

      expect(searchRequests).toEqual(["payment"]);
    } finally {
      page.off("request", onRequest);
    }
  });
});
