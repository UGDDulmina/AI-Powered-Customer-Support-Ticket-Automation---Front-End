 
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Headset,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { registerCustomer } from "../api/customerAuth.api";

import type {
  CustomerRegisterFormData,
  CustomerRegisterFormErrors,
  AuthenticatedCustomer,
} from "../types/customerAuth.types";

import {
  validateCustomerRegistration,
  getCustomerPasswordRequirements,
} from "../utils/customerAuthValidation";

const INITIAL_FORM: CustomerRegisterFormData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function getRegistrationError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    const status = error.response.status;

    if (status === 409) {
      return "An account with this email already exists.";
    }

    if (status === 422) {
      return "Please check your registration details.";
    }

    if (status === 429) {
      return "Too many requests. Please try again later.";
    }

    if (status >= 500) {
      return "A server error occurred. Please try again later.";
    }
  }

  return "Registration failed. Please try again.";
}

export default function CustomerRegisterPage() {
  const [form, setForm] =
    useState<CustomerRegisterFormData>(INITIAL_FORM);

  const [errors, setErrors] =
    useState<CustomerRegisterFormErrors>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const [registeredCustomer, setRegisteredCustomer] =
    useState<AuthenticatedCustomer | null>(null);

  const submissionLock = useRef(false);

  const requirements = getCustomerPasswordRequirements(
    form.password,
    form.confirmPassword
  );

  const updateField = (
    field: keyof CustomerRegisterFormData,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
      ...(field === "password"
        ? { confirmPassword: undefined }
        : {}),
    }));

    setServerError("");
  };

  const inputClass = (field: keyof CustomerRegisterFormData) =>
    `w-full rounded-lg border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 disabled:opacity-60 ${
      errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
    }`;

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submissionLock.current) {
      return;
    }

    setServerError("");

    const validationErrors =
      validateCustomerRegistration(form);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);

    try {
      const customer = await registerCustomer({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        password: form.password,
      });

      setRegisteredCustomer(customer);
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (error) {
      setServerError(getRegistrationError(error));

      if (
        axios.isAxiosError(error) &&
        error.response?.status === 409
      ) {
        setErrors((previous) => ({
          ...previous,
          email: "This email is already registered.",
        }));
      }
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  };

  if (registeredCustomer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2
              size={42}
              className="text-green-600"
            />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Registration Successful
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Welcome, {registeredCustomer.name}.
            Your customer account has been created successfully.
          </p>

          <div className="mt-6 rounded-lg bg-gray-50 p-4 text-left">
            <p className="text-xs text-gray-500">
              Registered email address
            </p>

            <p className="mt-1 break-all text-sm font-medium text-gray-900">
              {registeredCustomer.email}
            </p>
          </div>

          <Link
            to="/customer/login"
            state={{ email: registeredCustomer.email }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Continue to Login
            <ArrowRight size={18} />
          </Link>

          <p className="mt-5 text-xs text-gray-500">
            Sign in to create and manage your support tickets.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-200">
            <Headset
              size={32}
              className="text-white"
            />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Customer Portal
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create your account to get started.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xl shadow-gray-200/50 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Create an account
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Register to submit and track support tickets.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p className="text-sm text-red-700">
                {serverError}
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  maxLength={100}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  className={`${inputClass("name")} pl-10`}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  maxLength={255}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  className={`${inputClass("email")} pl-10`}
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Phone Number (Optional)
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  maxLength={20}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  className={`${inputClass("phone")} pl-10`}
                />
              </div>

              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={form.password}
                  maxLength={128}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(errors.password)}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  className={`${inputClass("password")} pl-10 pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  maxLength={128}
                  disabled={submitting}
                  required
                  aria-invalid={Boolean(errors.confirmPassword)}
                  onChange={(event) =>
                    updateField(
                      "confirmPassword",
                      event.target.value
                    )
                  }
                  className={`${inputClass("confirmPassword")} pl-10 pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="mb-3 text-xs font-semibold text-gray-700">
                Password Requirements
              </p>

              <div className="space-y-2 text-xs">
                <p
                  className={
                    requirements.minimumLength
                      ? "text-green-700"
                      : "text-gray-500"
                  }
                >
                  {requirements.minimumLength ? "✓" : "○"} At least 12 characters
                </p>

                <p
                  className={
                    requirements.maximumLength
                      ? "text-green-700"
                      : "text-gray-500"
                  }
                >
                  {requirements.maximumLength ? "✓" : "○"} Maximum 128 characters
                </p>

                <p
                  className={
                    requirements.notWhitespace
                      ? "text-green-700"
                      : "text-gray-500"
                  }
                >
                  {requirements.notWhitespace ? "✓" : "○"} Cannot contain only whitespace
                </p>

                <p
                  className={
                    requirements.passwordsMatch
                      ? "text-green-700"
                      : "text-gray-500"
                  }
                >
                  {requirements.passwordsMatch ? "✓" : "○"} Passwords must match
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                to="/customer/login"
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            <ShieldCheck
              size={16}
              className="text-green-600"
            />

            <p className="text-xs text-gray-500">
              Your password is securely hashed by our server.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Are you a support agent?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Agent Login
          </Link>
        </p>

        <p className="mt-8 text-center text-xs text-gray-400">
          AI-Powered Customer Support & Ticket Automation
        </p>
      </div>
    </div>
  );
}
