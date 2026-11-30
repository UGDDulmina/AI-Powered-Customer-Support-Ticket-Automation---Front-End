import {
  Search,
  Filter,
  X,
} from "lucide-react";

import type {
  CustomerTicketFiltersData,
  CustomerTicketStatusFilter,
  CustomerTicketPriorityFilter,
} from "../../../types/customerTicket.types";

interface CustomerTicketFiltersProps {
  filters: CustomerTicketFiltersData;
  onChange: (
    filters: CustomerTicketFiltersData
  ) => void;
  onClear: () => void;
}

export default function CustomerTicketFilters({
  filters,
  onChange,
  onClear,
}: CustomerTicketFiltersProps) {
  const hasFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== "all" ||
    filters.priority !== "all";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Filter
          size={18}
          className="text-gray-500"
        />

        <h3 className="text-sm font-semibold text-gray-900">
          Search and Filter
        </h3>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label
            htmlFor="ticket-search"
            className="mb-2 block text-xs font-medium text-gray-600"
          >
            Search Tickets
          </label>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3 text-gray-400"
            />

            <input
              id="ticket-search"
              type="search"
              value={filters.search}
              maxLength={200}
              placeholder="Search by subject..."
              onChange={(event) =>
                onChange({
                  ...filters,
                  search: event.target.value,
                })
              }
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ticket-status"
            className="mb-2 block text-xs font-medium text-gray-600"
          >
            Status
          </label>

          <select
            id="ticket-status"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target.value as CustomerTicketStatusFilter,
              })
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">
              All Statuses
            </option>

            <option value="open">
              Open
            </option>

            <option value="in_progress">
              In Progress
            </option>

            <option value="resolved">
              Resolved
            </option>

            <option value="closed">
              Closed
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="ticket-priority"
            className="mb-2 block text-xs font-medium text-gray-600"
          >
            Priority
          </label>

          <select
            id="ticket-priority"
            value={filters.priority}
            onChange={(event) =>
              onChange({
                ...filters,
                priority: event.target.value as CustomerTicketPriorityFilter,
              })
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">
              All Priorities
            </option>

            <option value="low">
              Low
            </option>

            <option value="medium">
              Medium
            </option>

            <option value="high">
              High
            </option>

            <option value="urgent">
              Urgent
            </option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasFilters}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={16} />

            Clear Filters
          </button>
        </div>
      </div>
    </section>
  );
}