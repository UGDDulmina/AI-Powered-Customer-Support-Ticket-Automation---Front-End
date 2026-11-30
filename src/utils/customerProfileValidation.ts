import {
  CUSTOMER_PROFILE_LIMITS,
} from "../types/customerProfile.types";

import type {
  CustomerProfileFormData,
  CustomerProfileFormErrors,
  CustomerChangePasswordFormData,
  CustomerChangePasswordFormErrors,
} from "../types/customerProfile.types";

const EMAIL_PATTERN =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomerProfile(
  form: CustomerProfileFormData,
  originalEmail: string
): CustomerProfileFormErrors {
  const errors: CustomerProfileFormErrors = {};

  const name = form.name.trim();

  const email = form.email
    .trim()
    .toLowerCase();

  const phone = form.phone.trim();

  const emailChanged =
    email !== originalEmail.trim().toLowerCase();

  if (
    name.length <
    CUSTOMER_PROFILE_LIMITS.NAME_MIN
  ) {
    errors.name =
      "Name must contain at least 2 characters.";
  } else if (
    name.length >
    CUSTOMER_PROFILE_LIMITS.NAME_MAX
  ) {
    errors.name =
      "Name cannot exceed 100 characters.";
  }

  if (!email) {
    errors.email =
      "Email address is required.";
  } else if (
    email.length >
    CUSTOMER_PROFILE_LIMITS.EMAIL_MAX
  ) {
    errors.email =
      "Email address is too long.";
  } else if (
    !EMAIL_PATTERN.test(email)
  ) {
    errors.email =
      "Enter a valid email address.";
  }

  if (
    phone.length >
    CUSTOMER_PROFILE_LIMITS.PHONE_MAX
  ) {
    errors.phone =
      "Phone number cannot exceed 20 characters.";
  }

  if (
    emailChanged &&
    !form.currentPassword
  ) {
    errors.currentPassword =
      "Enter your current password to change email.";
  } else if (
    form.currentPassword.length >
    CUSTOMER_PROFILE_LIMITS.PASSWORD_MAX
  ) {
    errors.currentPassword =
      "Password is too long.";
  }

  return errors;
}

export function validateCustomerPasswordChange(
  form: CustomerChangePasswordFormData
): CustomerChangePasswordFormErrors {
  const errors:
    CustomerChangePasswordFormErrors = {};

  if (!form.currentPassword) {
    errors.currentPassword =
      "Current password is required.";
  } else if (
    form.currentPassword.length >
    CUSTOMER_PROFILE_LIMITS.PASSWORD_MAX
  ) {
    errors.currentPassword =
      "Current password is too long.";
  }

  if (
    form.newPassword.length <
    CUSTOMER_PROFILE_LIMITS.PASSWORD_MIN
  ) {
    errors.newPassword =
      "New password must contain at least 12 characters.";
  } else if (
    form.newPassword.length >
    CUSTOMER_PROFILE_LIMITS.PASSWORD_MAX
  ) {
    errors.newPassword =
      "New password cannot exceed 128 characters.";
  } else if (
    !form.newPassword.trim()
  ) {
    errors.newPassword =
      "Password cannot contain only whitespace.";
  } else if (
    form.newPassword === form.currentPassword
  ) {
    errors.newPassword =
      "New password must be different from your current password.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword =
      "Confirm your new password.";
  } else if (
    form.confirmPassword !== form.newPassword
  ) {
    errors.confirmPassword =
      "Passwords do not match.";
  }

  return errors;
}