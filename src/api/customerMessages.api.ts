import {
  customerApiClient,
} from "./customerAuth.api";

import type {
  CustomerMessage,
  CustomerMessageCreateRequest,
} from "../types/customerMessage.types";

function validateMessage(
  message: CustomerMessage,
  ticketId: number
): boolean {
  return (
    Boolean(message) &&
    Number.isSafeInteger(message.id) &&
    message.id > 0 &&
    message.ticket_id === ticketId &&
    typeof message.content === "string" &&
    typeof message.created_at === "string" &&
    (
      message.sender_type === "customer" ||
      message.sender_type === "agent"
    )
  );
}

export const getCustomerMessages = async (
  ticketId: number,
  signal?: AbortSignal
): Promise<CustomerMessage[]> => {
  const response =
    await customerApiClient.get<CustomerMessage[]>(
      `/customer-portal/tickets/${ticketId}/messages`,
      { signal }
    );

  if (
    !Array.isArray(response.data) ||
    !response.data.every((message) =>
      validateMessage(message, ticketId)
    )
  ) {
    throw new Error(
      "Invalid conversation response."
    );
  }

  return response.data;
};

export const sendCustomerMessage = async (
  ticketId: number,
  payload: CustomerMessageCreateRequest
): Promise<CustomerMessage> => {
  const response =
    await customerApiClient.post<CustomerMessage>(
      `/customer-portal/tickets/${ticketId}/messages`,
      {
        content: payload.content.trim(),
      }
    );

  if (
    !validateMessage(response.data, ticketId) ||
    response.data.sender_type !== "customer"
  ) {
    throw new Error(
      "Invalid message submission response."
    );
  }

  return response.data;
};