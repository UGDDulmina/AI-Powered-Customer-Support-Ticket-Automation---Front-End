import {
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import axios from "axios";

import {
  ShieldCheck,
  KeyRound,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Circle,
} from "lucide-react";

import {
  DEFAULT_CUSTOMER_PASSWORD_FORM,
} from "../../../types/customerProfile.types";

import type {
  CustomerChangePasswordFormData,
  CustomerChangePasswordFormErrors,
  CustomerChangePasswordRequest,
} from "../../../types/customerProfile.types";

import {
  validateCustomerPasswordChange,
} from "../../../utils/customerProfileValidation";

import {
  getApiErrorMessage,
} from "../../../utils/apiError";

import CustomerPasswordInput from "./CustomerPasswordInput";

interface CustomerChangePasswordFormProps {
  disabled?: boolean;
  onChangePassword: (
    payload: CustomerChangePasswordRequest
  ) => Promise<void>;
}

interface PasswordRequirementProps {
  satisfied: boolean;
  label: string;
}

function PasswordRequirement({
  satisfied,
  label,
}: PasswordRequirementProps) {
  const Icon = satisfied
    ? CheckCircle2
    : Circle;

  return (
    <div
      className={`flex items-center gap-2 text-xs ${
        satisfied
          ? "text-green-600"
          : "text-gray-500"
      }`}
    >
      <Icon size={15} />

      <span>{label}</span>
    </div>
  );
}

function getPasswordError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail =
      error.response?.data?.detail;

    if (
      error.response?.status === 400 &&
      typeof detail === "string"
    ) {
      return detail;
    }
  }

  return getApiErrorMessage(error);
}

export default function CustomerChangePasswordForm({
  disabled = false,
  onChangePassword,
}: CustomerChangePasswordFormProps) {
  const [form, setForm] =
    useState<CustomerChangePasswordFormData>({
      ...DEFAULT_CUSTOMER_PASSWORD_FORM,
    });

  const [errors, setErrors] =
    useState<CustomerChangePasswordFormErrors>({});

  const [saving, setSaving] =
    useState(false);

  const [serverError, setServerError] =
    useState("");

  const submissionLock = useRef(false);

  const busy = disabled || saving;

  const requirements = [
    {
      label: "At least 12 characters",
      satisfied:
        form.newPassword.length >= 12,
    },
    {
      label: "No more than 128 characters",
      satisfied:
        form.newPassword.length > 0 &&
        form.newPassword.length <= 128,
    },
    {
      label: "Not whitespace only",
      satisfied:
        Boolean(form.newPassword.trim()),
    },
    {
      label: "Different from current password",
      satisfied:
        Boolean(form.currentPassword) &&
        Boolean(form.newPassword) &&
        form.newPassword !==
          form.currentPassword,
    },
    {
      label: "New passwords match",
      satisfied:
        Boolean(form.confirmPassword) &&
        form.newPassword ===
          form.confirmPassword,
    },
  ];

  const updateField = (
    field: keyof CustomerChangePasswordFormData,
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
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      busy ||
      submissionLock.current
    ) {
      return;
    }

    const validationErrors =
      validateCustomerPasswordChange(form);

    setErrors(validationErrors);
    setServerError("");

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    submissionLock.current = true;
    setSaving(true);

    try {
      await onChangePassword({
        current_password:
          form.currentPassword,
        new_password:
          form.newPassword,
      });

      setForm({
        ...DEFAULT_CUSTOMER_PASSWORD_FORM,
      });
    } catch (requestError) {
      setServerError(
        getPasswordError(requestError)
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
        <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
          <ShieldCheck size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-gray-900">
            Account Security
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Change your account password.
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

        <CustomerPasswordInput
          id="security-current-password"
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

        <CustomerPasswordInput
          id="security-new-password"
          label="New Password"
          value={form.newPassword}
          error={errors.newPassword}
          disabled={busy}
          autoComplete="new-password"
          onChange={(value) =>
            updateField(
              "newPassword",
              value
            )
          }
        />

        <CustomerPasswordInput
          id="security-confirm-password"
          label="Confirm New Password"
          value={form.confirmPassword}
          error={errors.confirmPassword}
          disabled={busy}
          autoComplete="new-password"
          onChange={(value) =>
            updateField(
              "confirmPassword",
              value
            )
          }
        />

        <div className="space-y-2.5 rounded-lg border border-gray-100 bg-gray-50 p-4">
          <p className="mb-3 text-xs font-semibold text-gray-700">
            Password Requirements
          </p>

          {requirements.map((requirement) => (
            <PasswordRequirement
              key={requirement.label}
              label={requirement.label}
              satisfied={requirement.satisfied}
            />
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
          <AlertCircle
            size={18}
            className="shrink-0 text-blue-600"
          />

          <p className="text-xs leading-relaxed text-blue-700">
            After changing your password,
            you will be signed out of this
            customer session. Sign in again
            using your new password.
          </p>
        </div>

        <div className="flex justify-end border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <KeyRound size={17} />
            )}

            {saving
              ? "Changing Password..."
              : "Change Password"}
          </button>
        </div>
      </form>
    </section>
  );
}