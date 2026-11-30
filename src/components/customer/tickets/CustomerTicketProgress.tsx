import {
  CircleDot,
  Ticket,
  Clock3,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";

import type {
  CustomerTicketStatus,
} from "../../../types/customerDashboard.types";

interface CustomerTicketProgressProps {
  status: CustomerTicketStatus;
}

const stages = [
  {
    value: "open",
    label: "Open",
    icon: Ticket,
    description:
      "Your support request has been received.",
  },
  {
    value: "in_progress",
    label: "In Progress",
    icon: Clock3,
    description:
      "Your support request is currently being handled.",
  },
  {
    value: "resolved",
    label: "Resolved",
    icon: CheckCircle2,
    description:
      "Your issue has been marked as resolved.",
  },
  {
    value: "closed",
    label: "Closed",
    icon: LockKeyhole,
    description:
      "Your support request has been closed.",
  },
] as const;

export default function CustomerTicketProgress({
  status,
}: CustomerTicketProgressProps) {
  const currentIndex = stages.findIndex(
    (stage) => stage.value === status
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="font-semibold text-gray-900">
        Ticket Progress
      </h3>

      <p className="mt-1 text-xs text-gray-500">
        Current position in the support lifecycle
      </p>

      <div className="mt-8 grid grid-cols-4">
        {stages.map((stage, index) => {
          const Icon = stage.icon;

          const isCurrent =
            index === currentIndex;

          const isEarlier =
            index < currentIndex;

          const isReached =
            isCurrent || isEarlier;

          return (
            <div
              key={stage.value}
              className="relative flex flex-col items-center"
              aria-current={
                isCurrent ? "step" : undefined
              }
            >
              {index < stages.length - 1 && (
                <div
                  className={`absolute left-1/2 top-5 h-0.5 w-full ${
                    index < currentIndex
                      ? "bg-blue-600"
                      : "bg-gray-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 sm:h-11 sm:w-11 ${
                  isReached
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-200 bg-white text-gray-400"
                } ${
                  isCurrent
                    ? "ring-4 ring-blue-100"
                    : ""
                }`}
              >
                {isCurrent ? (
                  <CircleDot size={20} />
                ) : (
                  <Icon size={19} />
                )}
              </div>

              <p
                className={`mt-3 text-center text-xs ${
                  isCurrent
                    ? "font-semibold text-blue-600"
                    : isEarlier
                      ? "font-medium text-gray-700"
                      : "text-gray-400"
                }`}
              >
                {stage.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-7 rounded-lg bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-900">
          {currentIndex >= 0
            ? stages[currentIndex].label
            : "Unknown Status"}
        </p>

        <p className="mt-1 text-xs leading-relaxed text-blue-700">
          {currentIndex >= 0
            ? stages[currentIndex].description
            : "The current ticket status is unavailable."}
        </p>
      </div>

      <p className="mt-3 text-xs text-gray-400">
        This diagram represents the current
        lifecycle position, not a historical
        record of every status transition.
      </p>
    </section>
  );
}