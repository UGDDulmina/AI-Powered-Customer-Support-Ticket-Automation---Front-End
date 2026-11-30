import { Link } from "react-router-dom";

import {
  CheckCircle2,
  Ticket,
  LayoutDashboard,
  PlusCircle,
  ArrowRight,
  Clock3,
} from "lucide-react";

import type {
  CustomerTicket,
} from "../../../types/customerTicket.types";

import {
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_STYLES,
  CUSTOMER_PRIORITY_STYLES,
} from "../../../types/customerDashboard.types";

interface CustomerTicketSuccessProps {
  ticket: CustomerTicket;
  onCreateAnother: () => void;
}

export default function CustomerTicketSuccess({
  ticket,
  onCreateAnother,
}: CustomerTicketSuccessProps) {
  return (
    <div
      role="status"
      className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2
            size={44}
            className="text-green-600"
          />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-gray-900">
          Ticket Submitted Successfully
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500">
          Your support request has been received.
          Our support team will review your issue.
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Ticket size={23} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">
              Ticket Reference
            </p>

            <p className="text-lg font-bold text-gray-900">
              #{ticket.id}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-gray-200 pt-5">
          <p className="text-xs font-medium text-gray-500">
            Subject
          </p>

          <p className="mt-1 break-words text-sm font-semibold text-gray-900">
            {ticket.subject}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="mb-2 text-xs text-gray-500">
              Status
            </p>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                CUSTOMER_STATUS_STYLES[ticket.status] ||
                "bg-gray-100 text-gray-600"
              }`}
            >
              {CUSTOMER_STATUS_LABELS[ticket.status] ||
                ticket.status}
            </span>
          </div>

          <div>
            <p className="mb-2 text-xs text-gray-500">
              Priority
            </p>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                CUSTOMER_PRIORITY_STYLES[ticket.priority] ||
                "bg-gray-100 text-gray-600"
              }`}
            >
              {ticket.priority}
            </span>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              Category
            </p>

            <p className="mt-1 text-sm font-medium capitalize text-gray-800">
              {ticket.category || "General"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              Submitted On
            </p>

            <p className="mt-1 text-sm font-medium text-gray-800">
              {new Date(
                ticket.created_at
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
        <Clock3
          size={20}
          className="shrink-0 text-blue-600"
        />

        <div>
          <h3 className="text-sm font-semibold text-blue-900">
            What happens next?
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-blue-700">
            Your request will be processed by our
            support system. You can track its progress
            through your customer portal.
          </p>
        </div>
      </div>

      <Link
            to={`/customer/tickets/${ticket.id}`}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
            <Ticket size={18} />

            View Ticket Details

            <ArrowRight size={16} />
      </Link>

      <div className="mt-6 space-y-3">
        <Link
          to="/customer/dashboard"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <LayoutDashboard size={18} />

          Back to Dashboard

          <ArrowRight size={16} />
        </Link>

        <button
          type="button"
          onClick={onCreateAnother}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <PlusCircle size={18} />

          Create Another Ticket
        </button>
      </div>
    </div>
  );
}