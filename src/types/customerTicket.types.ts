import type {
  CustomerTicketStatus,
  CustomerTicketPriority,
} from "./customerDashboard.types";

export interface CustomerTicketCreateRequest {
  subject: string;
  description: string;
}

export interface CustomerTicket {
  id: number;
  subject: string;
  description: string;
  status: CustomerTicketStatus;
  priority: CustomerTicketPriority;
  category: string | null;
  created_at: string;
}

export interface CustomerTicketFormData {
  subject: string;
  description: string;
}

export interface CustomerTicketFormErrors {
  subject?: string;
  description?: string;
}

export interface CustomerTicketListResponse {
  items: CustomerTicket[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface CustomerTicketQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerTicketStatus;
  priority?: CustomerTicketPriority;
}

export type CustomerTicketStatusFilter =
  | "all"
  | CustomerTicketStatus;

export type CustomerTicketPriorityFilter =
  | "all"
  | CustomerTicketPriority;

export interface CustomerTicketFiltersData {
  search: string;
  status: CustomerTicketStatusFilter;
  priority: CustomerTicketPriorityFilter;
}

export const CUSTOMER_TICKET_LIMITS = {
  SUBJECT_MIN: 3,
  SUBJECT_MAX: 200,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 5000,
} as const;

export const CUSTOMER_TICKET_PAGE_SIZE = 10;

export const DEFAULT_CUSTOMER_TICKET_FILTERS:
  CustomerTicketFiltersData = {
    search: "",
    status: "all",
    priority: "all",
  };