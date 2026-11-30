import {
  customerApiClient,
} from "./customerAuth.api";

import type {
  AuthenticatedCustomer,
} from "../types/customerAuth.types";

import type {
  CustomerProfileUpdateRequest,
  CustomerChangePasswordRequest,
  CustomerPasswordChangeResponse,
} from "../types/customerProfile.types";

export const updateCustomerProfile = async (
  payload: CustomerProfileUpdateRequest
): Promise<AuthenticatedCustomer> => {
  const response =
    await customerApiClient.patch<AuthenticatedCustomer>(
      "/customer-auth/me",
      {
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone?.trim() || null,
        ...(payload.current_password
          ? {
              current_password:
                payload.current_password,
            }
          : {}),
      }
    );

  if (
    !Number.isSafeInteger(response.data.id) ||
    response.data.id <= 0 ||
    response.data.role !== "customer" ||
    !response.data.is_active
  ) {
    throw new Error(
      "Invalid customer profile response."
    );
  }

  return response.data;
};

export const changeCustomerPassword = async (
  payload: CustomerChangePasswordRequest
): Promise<CustomerPasswordChangeResponse> => {
  const response =
    await customerApiClient.patch<CustomerPasswordChangeResponse>(
      "/customer-auth/change-password",
      payload
    );

  return response.data;
};