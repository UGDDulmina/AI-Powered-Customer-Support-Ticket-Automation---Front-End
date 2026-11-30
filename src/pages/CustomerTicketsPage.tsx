import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  PlusCircle,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useCustomerAuth,
} from "../hooks/useCustomerAuth";

import {
  getCustomerTickets,
} from "../api/customerTickets.api";

import {
  getCustomerDashboard,
} from "../api/customerDashboard.api";

import {
  getApiErrorMessage,
} from "../utils/apiError";

import {
  CUSTOMER_TICKET_PAGE_SIZE,
  DEFAULT_CUSTOMER_TICKET_FILTERS,
} from "../types/customerTicket.types";

import type {
  CustomerTicketFiltersData,
  CustomerTicketListResponse,
} from "../types/customerTicket.types";

import type {
  CustomerDashboardStatistics,
} from "../types/customerDashboard.types";

import CustomerTicketFilters from "../components/customer/tickets/CustomerTicketFilters";
import CustomerTicketTable from "../components/customer/tickets/CustomerTicketTable";
import CustomerDashboardStats from "../components/customer/dashboard/CustomerDashboardStats";

function CustomerTicketsContent() {
  const [filters, setFilters] =
    useState<CustomerTicketFiltersData>({
      ...DEFAULT_CUSTOMER_TICKET_FILTERS,
    });

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [data, setData] =
    useState<CustomerTicketListResponse | null>(
      null
    );

  const [statistics, setStatistics] =
    useState<CustomerDashboardStatistics | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [statisticsError, setStatisticsError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const searchPending =
    filters.search.trim() !== debouncedSearch;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(
        filters.search.trim()
      );

      setPage(1);
    }, 350);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [filters.search]);

  useEffect(() => {
    if (searchPending) {
      return;
    }

    const controller = new AbortController();

    const loadTickets = async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response =
          await getCustomerTickets(
            {
              page,
              limit: CUSTOMER_TICKET_PAGE_SIZE,
              search: debouncedSearch,
              status:
                filters.status === "all"
                  ? undefined
                  : filters.status,
              priority:
                filters.priority === "all"
                  ? undefined
                  : filters.priority,
            },
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        const lastPage = Math.max(
          1,
          response.total_pages
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setData(response);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            getApiErrorMessage(requestError)
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadTickets();

    return () => {
      controller.abort();
    };
  }, [
    page,
    debouncedSearch,
    searchPending,
    filters.status,
    filters.priority,
    refreshKey,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    const loadStatistics = async () => {
      setStatisticsError("");

      try {
        const response =
          await getCustomerDashboard(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setStatistics(
            response.statistics
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setStatisticsError(
            "Unable to refresh ticket statistics."
          );
        }
      }
    };

    void loadStatistics();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  const handleFiltersChange = (
    nextFilters: CustomerTicketFiltersData
  ) => {
    setFilters(nextFilters);
    setPage(1);
    setData(null);
    setLoading(true);
    setError("");
  };

  const clearFilters = () => {
    setFilters({
      ...DEFAULT_CUSTOMER_TICKET_FILTERS,
    });

    setDebouncedSearch("");
    setPage(1);
    setData(null);
    setLoading(true);
    setError("");
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  const refreshTickets = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  const changePage = (nextPage: number) => {
    if (
      !data ||
      nextPage < 1 ||
      nextPage > data.total_pages ||
      loading ||
      searchPending
    ) {
      return;
    }

    setData(null);
    setLoading(true);
    setPage(nextPage);
  };

  const hasFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== "all" ||
    filters.priority !== "all";

  const busy = loading || searchPending;

  const startRecord =
    data && data.total > 0
      ? (data.page - 1) * data.limit + 1
      : 0;

  const endRecord = data
    ? Math.min(
        data.page * data.limit,
        data.total
      )
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            My Support Tickets
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            View and track your support requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={refreshTickets}
            disabled={busy}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                busy ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          <Link
            to="/customer/tickets/create"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <PlusCircle size={18} />

            New Ticket
          </Link>
        </div>
      </div>

      {statistics && (
        <CustomerDashboardStats
          statistics={statistics}
        />
      )}

      {statisticsError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
          {statisticsError}

          {statistics &&
            " Previously loaded statistics are displayed."}
        </div>
      )}

      <CustomerTicketFilters
        filters={filters}
        onChange={handleFiltersChange}
        onClear={clearFilters}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <AlertCircle
            size={20}
            className="text-red-600"
          />

          <p className="flex-1 text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshTickets}
            className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-red-600"
          >
            Try Again
          </button>
        </div>
      )}

      {busy ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
          <LoaderCircle
            size={34}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading your tickets...
          </p>
        </div>
      ) : data && !error ? (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">
              Support Requests
            </h3>

            <span className="text-xs text-gray-500">
              {data.total} matching tickets
            </span>
          </div>

          <CustomerTicketTable
            tickets={data.items}
            hasFilters={hasFilters}
          />

          {data.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-xs text-gray-500">
                Showing {startRecord} to{" "}
                {endRecord} of {data.total} tickets
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={!data.has_previous}
                  onClick={() =>
                    changePage(page - 1)
                  }
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="text-sm font-medium text-gray-700">
                  Page {data.page} of{" "}
                  {data.total_pages}
                </span>

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={!data.has_next}
                  onClick={() =>
                    changePage(page + 1)
                  }
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

export default function CustomerTicketsPage() {
  const { customer } = useCustomerAuth();

  if (!customer) {
    return null;
  }

  return (
    <CustomerTicketsContent
      key={customer.id}
    />
  );
}