
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  LoaderCircle,
  Send,
  Ticket,
} from "lucide-react";

import { createCustomerTicket } from "../api/customerTickets.api";
import { getApiErrorMessage } from "../utils/apiError";
import CustomerTicketSuccess from "../components/customer/tickets/CustomerTicketSuccess";

import type {
  CustomerTicket,
  CustomerTicketFormData,
  CustomerTicketFormErrors,
} from "../types/customerTicket.types";

import {
  CUSTOMER_TICKET_LIMITS,
} from "../types/customerTicket.types";

const INITIAL_FORM: CustomerTicketFormData = {
  subject: "",
  description: "",
};

export default function CustomerCreateTicketPage() {
  const [form, setForm] =
    useState<CustomerTicketFormData>(INITIAL_FORM);

  const [errors, setErrors] =
    useState<CustomerTicketFormErrors>({});

  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [createdTicket, setCreatedTicket] =
    useState<CustomerTicket | null>(null);

  const submissionLock = useRef(false);

  const validateForm = (): CustomerTicketFormErrors => {
    const validationErrors: CustomerTicketFormErrors = {};

    const subject = form.subject.trim();
    const description = form.description.trim();

    if (
      subject.length < CUSTOMER_TICKET_LIMITS.SUBJECT_MIN ||
      subject.length > CUSTOMER_TICKET_LIMITS.SUBJECT_MAX
    ) {
      validationErrors.subject =
        "Subject must contain 3 to 200 characters.";
    }

    if (
      description.length < CUSTOMER_TICKET_LIMITS.DESCRIPTION_MIN ||
      description.length > CUSTOMER_TICKET_LIMITS.DESCRIPTION_MAX
    ) {
      validationErrors.description =
        "Description must contain 10 to 5000 characters.";
    }

    return validationErrors;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submissionLock.current) {
      return;
    }

    setServerError("");

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);

    try {
      const ticket = await createCustomerTicket({
        subject: form.subject.trim(),
        description: form.description.trim(),
      });

      setCreatedTicket(ticket);
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError("");
    setCreatedTicket(null);
  };

  if (createdTicket) {
    return (
      <CustomerTicketSuccess
        ticket={createdTicket}
        onCreateAnother={handleCreateAnother}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/customer/tickets"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to My Tickets
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Ticket size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Create Support Ticket
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Describe your issue so our support team can help.
            </p>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
          >
            <AlertCircle
              size={20}
              className="shrink-0 text-red-600"
            />
            <p className="text-sm text-red-700">
              {serverError}
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-6"
        >
          <div>
            <label
              htmlFor="subject"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Ticket Subject
            </label>

            <input
              id="subject"
              type="text"
              value={form.subject}
              onChange={(event) => {
                setForm((previous) => ({
                  ...previous,
                  subject: event.target.value,
                }));
                setErrors((previous) => ({
                  ...previous,
                  subject: undefined,
                }));
              }}
              placeholder="Briefly describe your issue"
              maxLength={CUSTOMER_TICKET_LIMITS.SUBJECT_MAX}
              disabled={submitting}
              aria-invalid={Boolean(errors.subject)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            />

            {errors.subject && (
              <p className="mt-2 text-xs text-red-600">
                {errors.subject}
              </p>
            )}

            <p className="mt-2 text-right text-xs text-gray-400">
              {form.subject.length}/200
            </p>
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Description
            </label>

            <textarea
              id="description"
              value={form.description}
              onChange={(event) => {
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }));
                setErrors((previous) => ({
                  ...previous,
                  description: undefined,
                }));
              }}
              placeholder="Explain what happened, what you expected, and any relevant details."
              rows={8}
              maxLength={CUSTOMER_TICKET_LIMITS.DESCRIPTION_MAX}
              disabled={submitting}
              aria-invalid={Boolean(errors.description)}
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            />

            {errors.description && (
              <p className="mt-2 text-xs text-red-600">
                {errors.description}
              </p>
            )}

            <p className="mt-2 text-right text-xs text-gray-400">
              {form.description.length}/5000
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
            Your support ticket will be linked to your
            customer account automatically.
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/customer/tickets"
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
