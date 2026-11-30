import {
  useRef,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  Settings,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  useCustomerAuth,
} from "../hooks/useCustomerAuth";

import {
  updateCustomerProfile,
  changeCustomerPassword,
} from "../api/customerProfile.api";

import {
  getCustomerToken,
} from "../api/customerAuth.api";

import type {
  AuthenticatedCustomer,
} from "../types/customerAuth.types";

import type {
  CustomerProfileUpdateRequest,
  CustomerChangePasswordRequest,
} from "../types/customerProfile.types";

import CustomerProfileSummary from "../components/customer/profile/CustomerProfileSummary";
import CustomerProfileForm from "../components/customer/profile/CustomerProfileForm";
import CustomerChangePasswordForm from "../components/customer/profile/CustomerChangePasswordForm";

interface CustomerProfileContentProps {
  customer: AuthenticatedCustomer;
}

type ProfileOperation =
  | "profile"
  | "password"
  | null;

function CustomerProfileContent({
  customer,
}: CustomerProfileContentProps) {
  const {
    refreshCustomer,
    logout,
  } = useCustomerAuth();

  const navigate = useNavigate();

  const [updatedProfile, setUpdatedProfile] =
    useState<AuthenticatedCustomer | null>(null);

  const [operation, setOperation] =
    useState<ProfileOperation>(null);

  const [syncWarning, setSyncWarning] =
    useState("");

  const operationLock = useRef(false);

  const displayedCustomer =
    updatedProfile || customer;

  const handleProfileUpdate = async (
    payload: CustomerProfileUpdateRequest
  ): Promise<AuthenticatedCustomer> => {
    if (operationLock.current) {
      throw new Error(
        "Another account operation is in progress."
      );
    }

    const sessionToken = getCustomerToken();

    if (!sessionToken) {
      throw new Error(
        "Your customer session has expired."
      );
    }

    operationLock.current = true;

    setOperation("profile");
    setSyncWarning("");

    try {
      const updatedCustomer =
        await updateCustomerProfile(payload);

      if (
        updatedCustomer.id !== customer.id ||
        getCustomerToken() !== sessionToken
      ) {
        throw new Error(
          "Customer session has changed."
        );
      }

      setUpdatedProfile(updatedCustomer);

      try {
        await refreshCustomer();
      } catch {
        if (
          getCustomerToken() === sessionToken
        ) {
          setSyncWarning(
            "Your profile was saved, but the account session could not be refreshed. Reload the page to synchronize your account information."
          );
        }
      }

      return updatedCustomer;
    } finally {
      operationLock.current = false;
      setOperation(null);
    }
  };

  const handlePasswordChange = async (
    payload: CustomerChangePasswordRequest
  ): Promise<void> => {
    if (operationLock.current) {
      throw new Error(
        "Another account operation is in progress."
      );
    }

    const sessionToken = getCustomerToken();

    if (!sessionToken) {
      throw new Error(
        "Your customer session has expired."
      );
    }

    operationLock.current = true;

    setOperation("password");

    try {
      await changeCustomerPassword(payload);

      if (
        getCustomerToken() !== sessionToken
      ) {
        return;
      }

      logout();

      navigate("/customer/login", {
        replace: true,
        state: {
          email: displayedCustomer.email,
          message:
            "Password changed successfully. Please sign in again.",
        },
      });
    } finally {
      operationLock.current = false;
      setOperation(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          <Settings size={25} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            My Profile
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your personal information
            and account security.
          </p>
        </div>
      </div>

      {syncWarning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <AlertCircle
            size={20}
            className="shrink-0 text-amber-600"
          />

          <p className="text-sm text-amber-700">
            {syncWarning}
          </p>
        </div>
      )}

      <CustomerProfileSummary
        customer={displayedCustomer}
      />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <CustomerProfileForm
          customer={displayedCustomer}
          disabled={operation !== null}
          onSave={handleProfileUpdate}
        />

        <CustomerChangePasswordForm
          disabled={operation !== null}
          onChangePassword={
            handlePasswordChange
          }
        />
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <ShieldCheck
          size={22}
          className="shrink-0 text-blue-600"
        />

        <div>
          <h3 className="text-sm font-semibold text-gray-800">
            Account Security
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Use a strong and unique password
            for your customer account.
            Never share your password or
            authentication token with anyone.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CustomerProfilePage() {
  const { customer } =
    useCustomerAuth();

  if (!customer) {
    return null;
  }

  return (
    <CustomerProfileContent
      key={customer.id}
      customer={customer}
    />
  );
}