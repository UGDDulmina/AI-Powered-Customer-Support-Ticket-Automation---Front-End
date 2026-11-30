import {
  CUSTOMER_TICKET_LIMITS,
} from "../types/customerTicket.types";

import type {
  CustomerTicketFormData,
  CustomerTicketFormErrors,
} from "../types/customerTicket.types";

export const validateCustomerTicket = (
  form: CustomerTicketFormData
): CustomerTicketFormErrors => {
  const errors: CustomerTicketFormErrors = {};

  const subject = form.subject.trim();
  const description = form.description.trim();

  if (!subject) {
    errors.subject = "Subject is required.";
  } else if (
    subject.length < CUSTOMER_TICKET_LIMITS.SUBJECT_MIN
  ) {
    errors.subject =
      "Subject must contain at least 3 characters.";
  } else if (
    subject.length > CUSTOMER_TICKET_LIMITS.SUBJECT_MAX
  ) {
    errors.subject =
      "Subject cannot exceed 200 characters.";
  }

  if (!description) {
    errors.description = "Description is required.";
  } else if (
    description.length <
    CUSTOMER_TICKET_LIMITS.DESCRIPTION_MIN
  ) {
    errors.description =
      "Description must contain at least 10 characters.";
  } else if (
    description.length >
    CUSTOMER_TICKET_LIMITS.DESCRIPTION_MAX
  ) {
    errors.description =
      "Description cannot exceed 5000 characters.";
  }

  return errors;
};