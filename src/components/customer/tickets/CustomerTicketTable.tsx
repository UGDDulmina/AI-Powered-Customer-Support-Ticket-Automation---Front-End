import { Link } from "react-router-dom";

import {
  Ticket,
  Eye,
  PlusCircle,
  SearchX,
} from "lucide-react";

import type {
  CustomerTicket,
} from "../../../types/customerTicket.types";

import {
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_STYLES,
  CUSTOMER_PRIORITY_STYLES,
} from "../../../types/customerDashboard.types";

interface CustomerTicketTableProps {
  tickets: CustomerTicket[];
  hasFilters: boolean;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CustomerTicketTable({
  tickets,
  hasFilters,
}: CustomerTicketTableProps) {
  if (tickets.length === 0) {
    const EmptyIcon = hasFilters
      ? SearchX
      : Ticket;

    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="rounded-full bg-gray-100 p-5">
          <EmptyIcon
            size={36}
            className="text-gray-400"
          />
        </div>

        <h3 className="mt-5 text-lg font-semibold text-gray-900">
          {hasFilters
            ? "No Matching Tickets"
            : "No Support Tickets Yet"}
        </h3>

        <p className="mt-2 max-w-sm text-sm text-gray-500">
          {hasFilters
            ? "Try changing your search or filter options."
            : "Create your first support ticket and our team will assist you."}
        </p>

        {!hasFilters && (
          <Link
            to="/customer/tickets/create"
            className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <PlusCircle size={17} />

            Create Ticket
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              {[
                "Ticket",
                "Category",
                "Status",
                "Priority",
                "Created Date",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                className="transition hover:bg-gray-50"
              >
                <td className="max-w-xs px-5 py-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                      <Ticket size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">
                        #{ticket.id}
                      </p>

                      <Link
                        to={`/customer/tickets/${ticket.id}`}
                        className="mt-1 block truncate text-sm font-semibold text-gray-900 hover:text-blue-600"
                      >
                        {ticket.subject}
                      </Link>

                      <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                        {ticket.description}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-5 text-sm capitalize text-gray-600">
                  {ticket.category || "General"}
                </td>

                <td className="px-5 py-5">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                      CUSTOMER_STATUS_STYLES[ticket.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {CUSTOMER_STATUS_LABELS[ticket.status] ||
                      ticket.status}
                  </span>
                </td>

                <td className="px-5 py-5">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                      CUSTOMER_PRIORITY_STYLES[ticket.priority] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {ticket.priority}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-500">
                  {formatDate(ticket.created_at)}
                </td>

                <td className="px-5 py-5">
                  <Link
                    to={`/customer/tickets/${ticket.id}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    <Eye size={15} />

                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}