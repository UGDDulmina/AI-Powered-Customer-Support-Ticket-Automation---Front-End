export type CustomerMessageSender =
  | "customer"
  | "agent";

export interface CustomerMessage {
  id: number;
  ticket_id: number;
  sender_type: CustomerMessageSender;
  content: string;
  created_at: string;
}

export interface CustomerMessageCreateRequest {
  content: string;
}

export const CUSTOMER_MESSAGE_MAX_LENGTH = 5000;

export const CUSTOMER_MESSAGE_REFRESH_INTERVAL = 5000;