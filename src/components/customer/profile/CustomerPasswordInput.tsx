import { useState } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

interface CustomerPasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  autoComplete?:
    | "current-password"
    | "new-password";
}

export default function CustomerPasswordInput({
  id,
  label,
  value,
  onChange,
  error,
  disabled = false,
  autoComplete = "current-password",
}: CustomerPasswordInputProps) {
  const [visible, setVisible] =
    useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={17}
          className="absolute left-3 top-3.5 text-gray-400"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          disabled={disabled}
          maxLength={128}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`w-full rounded-lg border py-3 pl-10 pr-12 text-sm outline-none transition focus:ring-2 disabled:bg-gray-50 ${
            error
              ? "border-red-400 focus:ring-red-100"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
          }`}
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
          aria-pressed={visible}
          onClick={() =>
            setVisible((previous) => !previous)
          }
          className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-700"
        >
          {visible ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}