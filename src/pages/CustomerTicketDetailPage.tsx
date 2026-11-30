import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import axios from "axios";

import {
  ArrowLeft,
  Ticket,
  CalendarDays,
  Tag,
  Flag,
  Clock3,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  MessagesSquare,
  FileText,
} from "lucide-react";

import {
  useCustomerAuth,
} from "../hooks/useCustomerAuth";

import {
  getCustomerTicketById,
} from "../api/customerTickets.api";

import {
  getApiErrorMessage,
} from "../utils/apiError";

import type {
  CustomerTicket,
} from "../types/customerTicket.types";

import {
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_STYLES,
  CUSTOMER_PRIORITY_STYLES,
} from "../types/customerDashboard.types";

import CustomerTicketProgress from "../components/customer/tickets/CustomerTicketProgress";

interface CustomerTicketDetailContentProps {
  ticketId: number;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function CustomerTicketDetailContent({
  ticketId,
}: CustomerTicketDetailContentProps) {
  const [ticket, setTicket] =
    useState<CustomerTicket | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [notFound, setNotFound] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadTicket = async () => {
      setLoading(true);
      setError("");
      setNotFound(false);

      try {
        const response =
          await getCustomerTicketById(
            ticketId,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setTicket(response);
        }
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        setTicket(null);

        if (
          axios.isAxiosError(requestError) &&
          requestError.response?.status === 404
        ) {
          setNotFound(true);

          setError(
            "This support ticket could not be found."
          );
        } else {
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

    void loadTicket();

    return () => {
      controller.abort();
    };
  }, [ticketId, refreshKey]);

  const refreshTicket = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/customer/tickets"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={17} />

          Back to My Tickets
        </Link>

        <button
          type="button"
          onClick={refreshTicket}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {loading && !ticket && (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
          <LoaderCircle
            size={36}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading ticket details...
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm"
        >
          <AlertCircle
            size={42}
            className="mx-auto text-red-500"
          />

          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            {notFound
              ? "Ticket Not Found"
              : "Unable to Load Ticket"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {error}
          </p>

          {!notFound && (
            <button
              type="button"
              onClick={refreshTicket}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          )}

          <Link
            to="/customer/tickets"
            className="mt-4 block text-sm font-medium text-blue-600 hover:underline"
          >
            Return to My Tickets
          </Link>
        </div>
      )}

      {ticket && !error && (
        <>
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <Ticket size={27} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-400">
                    Ticket #{ticket.id}
                  </p>

                  <h2 className="mt-1 break-words text-xl font-bold text-gray-900 sm:text-2xl">
                    {ticket.subject}
                  </h2>

                  <p className="mt-2 text-xs text-gray-500">
                    Submitted on{" "}
                    {formatDate(ticket.created_at)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-xs font-semibold ${
                  CUSTOMER_STATUS_STYLES[ticket.status] ||
                  "bg-gray-100 text-gray-600"
                }`}
              >
                {CUSTOMER_STATUS_LABELS[ticket.status] ||
                  ticket.status}
              </span>
            </div>

            <div className="mt-6 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Flag size={16} />

                  <span className="text-xs">
                    Priority
                  </span>
                </div>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    CUSTOMER_PRIORITY_STYLES[ticket.priority] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {ticket.priority}
                </span>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Tag size={16} />

                  <span className="text-xs">
                    Category
                  </span>
                </div>

                <p className="mt-3 text-sm font-semibold capitalize text-gray-900">
                  {ticket.category || "General"}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock3 size={16} />

                  <span className="text-xs">
                    Current Status
                  </span>
                </div>

                <p className="mt-3 text-sm font-semibold text-gray-900">
                  {CUSTOMER_STATUS_LABELS[ticket.status] ||
                    ticket.status}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <CalendarDays size={16} />

                  <span className="text-xs">
                    Created Date
                  </span>
                </div>

                <p className="mt-3 text-sm font-semibold text-gray-900">
                  {formatDate(ticket.created_at)}
                </p>
              </div>
            </div>
          </section>

          <div className="grid items-start gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <FileText size={20} />
                  </div>

                  <h3 className="font-semibold text-gray-900">
                    Issue Description
                  </h3>
                </div>

                <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700">
                  {ticket.description}
                </p>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-2.5 text-purple-600">
                    <MessagesSquare size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Support Conversation
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Communicate with your support team
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
                  <p className="text-sm font-medium text-gray-600">
                    Conversation functionality
                    is coming in the next phase.
                  </p>
                </div>
              </section>
            </div>

            <CustomerTicketProgress
              status={ticket.status}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default function CustomerTicketDetailPage() {
  const { ticketId } = useParams();

  const { customer } = useCustomerAuth();

  const numericTicketId = Number(ticketId);

  if (!customer) {
    return null;
  }

  if (
    !ticketId ||
    !/^[1-9]\d*$/.test(ticketId) ||
    !Number.isSafeInteger(numericTicketId) ||
    numericTicketId <= 0 ||
    numericTicketId > 2147483647
  ) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <AlertCircle
          size={40}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Invalid Ticket Reference
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          The provided ticket ID is invalid.
        </p>

        <Link
          to="/customer/tickets"
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-600"
        >
          <ArrowLeft size={16} />

          Back to My Tickets
        </Link>
      </div>
    );
  }

  return (
    <CustomerTicketDetailContent
      key={`${customer.id}-${numericTicketId}`}
      ticketId={numericTicketId}
    />
  );
}