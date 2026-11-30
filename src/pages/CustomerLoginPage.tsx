import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  PlusCircle,
  Ticket,
  UserRound,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Headset,
} from "lucide-react";

import {
  useCustomerAuth,
} from "../hooks/useCustomerAuth";

import {
  getCustomerDashboard,
} from "../api/customerDashboard.api";

import {
  getApiErrorMessage,
} from "../utils/apiError";

import type {
  CustomerDashboardData,
} from "../types/customerDashboard.types";

import CustomerDashboardStats from "../components/customer/dashboard/CustomerDashboardStats";
import CustomerDashboardChart from "../components/customer/dashboard/CustomerDashboardChart";
import CustomerRecentTickets from "../components/customer/dashboard/CustomerRecentTickets";

interface DashboardContentProps {
  customerName: string;
}

const quickActions = [
  {
    title: "Create Support Ticket",
    description: "Submit a new request to our support team.",
    path: "/customer/tickets/create",
    icon: PlusCircle,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Track My Tickets",
    description: "Check the progress of your support requests.",
    path: "/customer/tickets",
    icon: Ticket,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Manage Profile",
    description: "View and update your account information.",
    path: "/customer/profile",
    icon: UserRound,
    color: "bg-green-100 text-green-600",
  },
];

function DashboardContent({
  customerName,
}: DashboardContentProps) {
  const [data, setData] =
    useState<CustomerDashboardData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          await getCustomerDashboard(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        setData(response);
        setLastUpdated(new Date().toISOString());
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          getApiErrorMessage(requestError)
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  const refreshDashboard = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-blue-600 p-6 text-white shadow-sm sm:p-8">
        <Headset
          size={190}
          className="pointer-events-none absolute -bottom-12 -right-8 hidden text-white/10 sm:block"
        />

        <div className="relative">
          <p className="text-sm font-medium text-blue-100">
            Customer Support Portal
          </p>

          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Welcome, {customerName}
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100">
            Create support requests, track their
            progress and communicate with our
            support team from one convenient place.
          </p>

          <Link
            to="/customer/tickets/create"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            <PlusCircle size={18} />

            Create New Ticket
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Ticket Overview
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {lastUpdated
              ? `Last updated: ${new Date(
                  lastUpdated
                ).toLocaleTimeString()}`
              : "Your personal support activity"}
          </p>
        </div>

        <button
          type="button"
          onClick={refreshDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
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

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <AlertCircle
            size={20}
            className="shrink-0 text-red-600"
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm text-red-700">
              {error}
            </p>

            {data && (
              <p className="mt-1 text-xs text-red-600">
                Displaying previously loaded data.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
            className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      )}

      {loading && !data && (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
          <LoaderCircle
            size={34}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      )}

      {data && (
        <>
          <CustomerDashboardStats
            statistics={data.statistics}
          />

          <div className="grid items-start gap-6 xl:grid-cols-3">
            <div className="xl:col-span-1">
              <CustomerDashboardChart
                statistics={data.statistics}
              />
            </div>

            <div className="xl:col-span-2">
              <CustomerRecentTickets
                tickets={data.recent_tickets}
              />
            </div>
          </div>
        </>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Quick Actions
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`rounded-xl p-3 ${action.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-gray-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function CustomerDashboardPage() {
  const { customer } = useCustomerAuth();

  if (!customer) {
    return null;
  }

  return (
    <DashboardContent
      key={customer.id}
      customerName={customer.name}
    />
  );
}