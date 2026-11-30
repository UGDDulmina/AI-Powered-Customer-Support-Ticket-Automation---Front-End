export interface CustomerProfileUpdateRequest {
  name: string;
  email: string;
  phone: string | null;
  current_password?: string;
}

export interface CustomerChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface CustomerPasswordChangeResponse {
  message: string;
}

export interface CustomerProfileFormData {
  name: string;
  email: string;
  phone: string;
  currentPassword: string;
}

export interface CustomerChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type CustomerProfileFormErrors =
  Partial<
    Record<keyof CustomerProfileFormData, string>
  >;

export type CustomerChangePasswordFormErrors =
  Partial<
    Record<
      keyof CustomerChangePasswordFormData,
      string
    >
  >;

export const CUSTOMER_PROFILE_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 255,
  PHONE_MAX: 20,
  PASSWORD_MIN: 12,
  PASSWORD_MAX: 128,
} as const;

export const DEFAULT_CUSTOMER_PASSWORD_FORM:
  CustomerChangePasswordFormData = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };