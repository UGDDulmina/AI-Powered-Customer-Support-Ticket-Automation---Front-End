import {
  customerApiClient,
} from "./customerAuth.api";

import type {
  CustomerTicket,
  CustomerTicketCreateRequest,
  CustomerTicketListResponse,
  CustomerTicketQuery,
} from "../types/customerTicket.types";

export const createCustomerTicket = async (
  payload: CustomerTicketCreateRequest
): Promise<CustomerTicket> => {
  const response =
    await customerApiClient.post<CustomerTicket>(
      "/customer-portal/tickets",
      {
        subject: payload.subject.trim(),
        description: payload.description.trim(),
      }
    );

  if (
    !Number.isSafeInteger(response.data.id) ||
    response.data.id <= 0
  ) {
    throw new Error(
      "Invalid ticket creation response."
    );
  }

  return response.data;
};

export const getCustomerTickets = async (
  query: CustomerTicketQuery = {},
  signal?: AbortSignal
): Promise<CustomerTicketListResponse> => {
  const response =
    await customerApiClient.get<CustomerTicketListResponse>(
      "/customer-portal/tickets",
      {
        params: {
          page: query.page ?? 1,
          limit: query.limit ?? 10,
          search:
            query.search?.trim() || undefined,
          status: query.status,
          priority: query.priority,
        },
        signal,
      }
    );

  if (
    !Array.isArray(response.data.items) ||
    !Number.isInteger(response.data.total) ||
    response.data.total < response.data.items.length
  ) {
    throw new Error(
      "Invalid customer ticket list response."
    );
  }

  return response.data;
};

export const getCustomerTicketById = async (
  ticketId: number,
  signal?: AbortSignal
): Promise<CustomerTicket> => {
  if (
    !Number.isSafeInteger(ticketId) ||
    ticketId <= 0 ||
    ticketId > 2147483647
  ) {
    throw new Error("Invalid ticket ID.");
  }

  const response =
    await customerApiClient.get<CustomerTicket>(
      `/customer-portal/tickets/${ticketId}`,
      { signal }
    );

  if (response.data.id !== ticketId) {
    throw new Error(
      "Invalid ticket details response."
    );
  }

  return response.data;
};