import {
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import axios from "axios";

import {
  UserRound,
  Save,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import type {
  AuthenticatedCustomer,
} from "../../../types/customerAuth.types";

import type {
  CustomerProfileFormData,
  CustomerProfileFormErrors,
  CustomerProfileUpdateRequest,
} from "../../../types/customerProfile.types";

import {
  validateCustomerProfile,
} from "../../../utils/customerProfileValidation";

import {
  getApiErrorMessage,
} from "../../../utils/apiError";

import CustomerPasswordInput from "./CustomerPasswordInput";

interface CustomerProfileFormProps {
  customer: AuthenticatedCustomer;
  disabled?: boolean;
  onSave: (
    payload: CustomerProfileUpdateRequest
  ) => Promise<AuthenticatedCustomer>;
}

function getInitialForm(
  customer: AuthenticatedCustomer
): CustomerProfileFormData {
  return {
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    currentPassword: "",
  };
}

function getProfileError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail =
      error.response?.data?.detail;

    if (
      (
        error.response?.status === 400 ||
        error.response?.status === 409
      ) &&
      typeof detail === "string"
    ) {
      return detail;
    }
  }

  return getApiErrorMessage(error);
}

export default function CustomerProfileForm({
  customer,
  disabled = false,
  onSave,
}: CustomerProfileFormProps) {
  const [form, setForm] =
    useState<CustomerProfileFormData>(
      () => getInitialForm(customer)
    );

  const [errors, setErrors] =
    useState<CustomerProfileFormErrors>({});

  const [saving, setSaving] =
    useState(false);

  const [serverError, setServerError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const submissionLock = useRef(false);

  const emailChanged =
    form.email.trim().toLowerCase() !==
    customer.email.trim().toLowerCase();

  const hasChanges =
    form.name.trim() !== customer.name ||
    emailChanged ||
    form.phone.trim() !==
      (customer.phone || "");

  const busy = disabled || saving;

  const updateField = (
    field: keyof CustomerProfileFormData,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setServerError("");
    setSuccess("");
  };

  const resetForm = () => {
    setForm(getInitialForm(customer));
    setErrors({});
    setServerError("");
    setSuccess("");
  };

  const inputClass = (error?: string) =>
    `w-full rounded-lg border px-4 py-3 text-sm outline-none focus:ring-2 disabled:bg-gray-50 ${
      error
        ? "border-red-400 focus:ring-red-100"
        : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
    }`;

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      busy ||
      submissionLock.current ||
      !hasChanges
    ) {
      return;
    }

    const validationErrors =
      validateCustomerProfile(
        form,
        customer.email
      );

    setErrors(validationErrors);
    setServerError("");
    setSuccess("");

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    submissionLock.current = true;

    setSaving(true);

    try {
      const updatedCustomer =
        await onSave({
          name: form.name.trim(),
          email: form.email
            .trim()
            .toLowerCase(),
          phone: form.phone.trim() || null,
          ...(emailChanged
            ? {
                current_password:
                  form.currentPassword,
              }
            : {}),
        });

      setForm(
        getInitialForm(updatedCustomer)
      );

      setSuccess(
        "Your profile has been updated successfully."
      );
    } catch (requestError) {
      setServerError(
        getProfileError(requestError)
      );

      setForm((previous) => ({
        ...previous,
        currentPassword: "",
      }));
    } finally {
      submissionLock.current = false;
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
          <UserRound size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-gray-900">
            Personal Information
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Manage your customer account details.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-5"
      >
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
          >
            <AlertCircle
              size={18}
              className="shrink-0 text-red-600"
            />

            <p className="text-sm text-red-700">
              {serverError}
            </p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4"
          >
            <CheckCircle2
              size={18}
              className="shrink-0 text-green-600"
            />

            <p className="text-sm text-green-700">
              {success}
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="profile-name"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Full Name
          </label>

          <input
            id="profile-name"
            value={form.name}
            autoComplete="name"
            maxLength={100}
            disabled={busy}
            aria-invalid={Boolean(errors.name)}
            onChange={(event) =>
              updateField(
                "name",
                event.target.value
              )
            }
            className={inputClass(errors.name)}
          />

          {errors.name && (
            <p className="mt-1.5 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Email Address
          </label>

          <input
            id="profile-email"
            type="email"
            value={form.email}
            autoComplete="email"
            maxLength={255}
            disabled={busy}
            aria-invalid={Boolean(errors.email)}
            onChange={(event) =>
              updateField(
                "email",
                event.target.value
              )
            }
            className={inputClass(errors.email)}
          />

          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Phone Number
          </label>

          <input
            id="profile-phone"
            type="tel"
            value={form.phone}
            autoComplete="tel"
            maxLength={20}
            disabled={busy}
            placeholder="Optional phone number"
            aria-invalid={Boolean(errors.phone)}
            onChange={(event) =>
              updateField(
                "phone",
                event.target.value
              )
            }
            className={inputClass(errors.phone)}
          />

          {errors.phone && (
            <p className="mt-1.5 text-xs text-red-600">
              {errors.phone}
            </p>
          )}
        </div>

        {emailChanged && (
          <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={20}
                className="shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Security Verification Required
                </p>

                <p className="mt-1 text-xs leading-relaxed text-amber-700">
                  Enter your current password
                  to confirm the email change.
                  Your new email will be used
                  for future logins.
                </p>
              </div>
            </div>

            <CustomerPasswordInput
              id="profile-current-password"
              label="Current Password"
              value={form.currentPassword}
              error={errors.currentPassword}
              disabled={busy}
              onChange={(value) =>
                updateField(
                  "currentPassword",
                  value
                )
              }
            />
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={resetForm}
            disabled={busy}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCcw size={16} />

            Reset
          </button>

          <button
            type="submit"
            disabled={busy || !hasChanges}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {saving
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}