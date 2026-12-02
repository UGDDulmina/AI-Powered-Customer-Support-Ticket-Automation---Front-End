
import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ShieldAlert,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import { getMyTicketById } from "../api/agentTickets.api";

import { getApiErrorMessage } from "../utils/apiError";

import TicketDetailPage from "../components/tickets/TicketDetailPage";

import TicketActivityTimeline from "../components/admin/tickets/TicketActivityTimeline";

interface ContentProps {
  ticketId: number;
  agentId: number;
}

const AgentTicketDetailContent = ({
  ticketId,
  agentId,
}: ContentProps) => {
  const [authorized, setAuthorized] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const verifyAccess = async () => {
      setLoading(true);
      setAuthorized(false);
      setError("");

      try {
        await getMyTicketById(
          ticketId,
          agentId,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setAuthorized(true);
        }
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void verifyAccess();

    return () => controller.abort();
  }, [ticketId, agentId, refreshKey]);

  const handleRefresh = () => {
    setAuthorized(false);
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/agent/tickets"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to My Tickets
        </Link>

        {authorized && (
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
          <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />

          <p className="mt-3 text-sm text-gray-500">
            Verifying ticket access...
          </p>
        </div>
      ) : !authorized ? (
        <div className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
          <div className="rounded-full bg-red-100 p-4">
            <ShieldAlert className="h-10 w-10 text-red-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Ticket Unavailable
          </h2>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            {error ||
              "You do not have permission to access this ticket."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/agent/tickets"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Back to My Tickets
            </Link>

            <button
              onClick={handleRefresh}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <>
          <TicketDetailPage
            key={`${ticketId}-${refreshKey}`}
          />

          <TicketActivityTimeline
            ticketId={ticketId}
            refreshKey={refreshKey}
          />
        </>
      )}
    </div>
  );
};

const AgentTicketDetailPage = () => {
  const { ticketId } = useParams();

  const { user, loading } = useAuth();

  const numericTicketId = Number(ticketId);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (
    !user ||
    user.role !== "agent" ||
    !Number.isSafeInteger(numericTicketId) ||
    numericTicketId <= 0
  ) {
    return (
      <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="font-medium text-red-700">
          Invalid ticket or unauthorized access.
        </p>

        <Link
          to="/agent/tickets"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to My Tickets
        </Link>
      </div>
    );
  }

  return (
    <AgentTicketDetailContent
      key={`${user.id}-${numericTicketId}`}
      ticketId={numericTicketId}
      agentId={user.id}
    />
  );
};

export default AgentTicketDetailPage;
