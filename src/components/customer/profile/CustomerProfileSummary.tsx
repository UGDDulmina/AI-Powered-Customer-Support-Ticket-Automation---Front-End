import {
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import type {
  AuthenticatedCustomer,
} from "../../../types/customerAuth.types";

interface CustomerProfileSummaryProps {
  customer: AuthenticatedCustomer;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("") || "C";
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );
}

export default function CustomerProfileSummary({
  customer,
}: CustomerProfileSummaryProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="h-24 bg-gradient-to-r from-blue-700 to-blue-500" />

      <div className="px-6 pb-6">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-2xl font-bold text-blue-700 shadow-sm">
            {getInitials(customer.name)}
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              customer.is_active
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                customer.is_active
                  ? "bg-green-500"
                  : "bg-gray-400"
              }`}
            />

            {customer.is_active
              ? "Active Account"
              : "Inactive Account"}
          </span>
        </div>

        <h2 className="mt-4 break-words text-xl font-bold text-gray-900">
          {customer.name}
        </h2>

        <p className="mt-1 break-all text-sm text-gray-500">
          {customer.email}
        </p>

        <div className="mt-6 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <UserRound size={18} />
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Account Type
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                Customer
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <Mail size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">
                Email Address
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                {customer.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <Phone size={18} />
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Phone Number
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                {customer.phone ||
                  "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <CalendarDays size={18} />
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Member Since
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                {formatDate(
                  customer.created_at
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-lg bg-gray-50 p-4">
          <ShieldCheck
            size={21}
            className="shrink-0 text-blue-600"
          />

          <p className="text-xs leading-relaxed text-gray-500">
            Your account information is used to
            manage your support requests and
            authenticate your customer session.
          </p>
        </div>
      </div>
    </section>
  );
}