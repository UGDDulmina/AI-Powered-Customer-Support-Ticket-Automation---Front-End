import {
  Headset,
  UserRound,
} from "lucide-react";

import type {
  CustomerMessage,
} from "../../../types/customerMessage.types";

interface CustomerMessageBubbleProps {
  message: CustomerMessage;
}

function formatMessageTime(
  value: string
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  return date.toLocaleTimeString(
    "en-US",
    {
      hour: "numeric",
      minute: "2-digit",
    }
  );
}

export default function CustomerMessageBubble({
  message,
}: CustomerMessageBubbleProps) {
  const isCustomer =
    message.sender_type === "customer";

  const AvatarIcon = isCustomer
    ? UserRound
    : Headset;

  return (
    <div
      className={`flex items-start gap-3 ${
        isCustomer
          ? "flex-row-reverse"
          : "flex-row"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          isCustomer
            ? "bg-blue-100 text-blue-600"
            : "bg-gray-200 text-gray-600"
        }`}
      >
        <AvatarIcon size={18} />
      </div>

      <div
        className={`max-w-[82%] space-y-1 ${
          isCustomer
            ? "items-end text-right"
            : "items-start text-left"
        }`}
      >
        <p className="text-xs font-medium text-gray-500">
          {isCustomer
            ? "You"
            : "Support Team"}
        </p>

        <div
          className={`rounded-2xl px-4 py-3 text-left ${
            isCustomer
              ? "rounded-tr-sm bg-blue-600 text-white"
              : "rounded-tl-sm border border-gray-200 bg-white text-gray-700"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed [overflow-wrap:anywhere]">
            {message.content}
          </p>
        </div>

        <p className="text-[11px] text-gray-400">
          {formatMessageTime(
            message.created_at
          )}
        </p>
      </div>
    </div>
  );
}