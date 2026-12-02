import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import axios from "axios";

import {
  MessagesSquare,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  MessageCircle,
  ArrowDown,
} from "lucide-react";

import {
  getCustomerMessages,
  sendCustomerMessage,
} from "../../../api/customerMessages.api";

import {
  getApiErrorMessage,
} from "../../../utils/apiError";

import {
  CUSTOMER_MESSAGE_REFRESH_INTERVAL,
} from "../../../types/customerMessage.types";

import type {
  CustomerMessage,
} from "../../../types/customerMessage.types";

import type {
  CustomerTicketStatus,
} from "../../../types/customerDashboard.types";

import CustomerMessageBubble from "./CustomerMessageBubble";
import CustomerMessageComposer from "./CustomerMessageComposer";


interface CustomerConversationProps {
  ticketId: number;
  ticketStatus: CustomerTicketStatus;
  onTicketChanged?: () => void;
}

function getDateKey(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "unknown";
  }

  return date.toDateString();
}

function formatMessageDate(
  value: string
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  const today = new Date();

  const yesterday = new Date();

  yesterday.setDate(
    today.getDate() - 1
  );

  if (
    date.toDateString() ===
    today.toDateString()
  ) {
    return "Today";
  }

  if (
    date.toDateString() ===
    yesterday.toDateString()
  ) {
    return "Yesterday";
  }

  return date.toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );
}

function sortMessages(
  messages: CustomerMessage[]
): CustomerMessage[] {
  return [...messages].sort(
    (first, second) => {
      const difference =
        new Date(first.created_at).getTime() -
        new Date(second.created_at).getTime();

      return difference || first.id - second.id;
    }
  );
}

export default function CustomerConversation({
  ticketId,
  ticketStatus,
  onTicketChanged,
}: CustomerConversationProps) {
  const [messages, setMessages] =
    useState<CustomerMessage[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [hasLoaded, setHasLoaded] =
    useState(false);

  const [accessDenied, setAccessDenied] =
    useState(false);

  const [serverClosed, setServerClosed] =
    useState(false);

  const [showScrollButton, setShowScrollButton] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const scrollContainerRef =
    useRef<HTMLDivElement | null>(null);

  const requestController =
    useRef<AbortController | null>(null);

  const requestVersion = useRef(0);

  const mountedRef = useRef(false);

  const nearBottomRef = useRef(true);

  const isClosed =
    ticketStatus === "closed" ||
    serverClosed;

  const scrollToBottom = useCallback(
    (smooth = false) => {
      const container =
        scrollContainerRef.current;

      if (!container) {
        return;
      }

      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth
          ? "smooth"
          : "auto",
      });

      nearBottomRef.current = true;

      setShowScrollButton(false);
    },
    []
  );

  const loadMessages = useCallback(
    async () => {
      requestController.current?.abort();

      const controller =
        new AbortController();

      requestController.current =
        controller;

      const version =
        ++requestVersion.current;

      setRefreshing(true);

      try {
        const response =
          await getCustomerMessages(
            ticketId,
            controller.signal
          );

        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          version !== requestVersion.current
        ) {
          return;
        }

        setMessages(
          sortMessages(response)
        );

        setHasLoaded(true);
        setAccessDenied(false);
        setError("");
      } catch (requestError) {
        if (
          controller.signal.aborted ||
          !mountedRef.current ||
          version !== requestVersion.current
        ) {
          return;
        }

        const statusCode =
          axios.isAxiosError(requestError)
            ? requestError.response?.status
            : undefined;

        if (
          statusCode === 401 ||
          statusCode === 403 ||
          statusCode === 404
        ) {
          setMessages([]);
          setHasLoaded(false);
          setAccessDenied(true);
        }

        setError(
          getApiErrorMessage(requestError)
        );
      } finally {
        if (
          !controller.signal.aborted &&
          mountedRef.current &&
          version === requestVersion.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [ticketId]
  );

  useEffect(() => {
    mountedRef.current = true;

    let stopped = false;

    let timeout: number | undefined;

    const pollMessages = async () => {
      if (stopped) {
        return;
      }

      if (
        document.visibilityState === "visible"
      ) {
        await loadMessages();
      }

      if (!stopped) {
        timeout = window.setTimeout(
          pollMessages,
          CUSTOMER_MESSAGE_REFRESH_INTERVAL
        );
      }
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible"
      ) {
        if (timeout !== undefined) {
          window.clearTimeout(timeout);
        }

        setRefreshKey(
          (previous) => previous + 1
        );
      }
    };

    void pollMessages();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      stopped = true;
      mountedRef.current = false;

      requestController.current?.abort();

      if (timeout !== undefined) {
        window.clearTimeout(timeout);
      }

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [loadMessages, refreshKey]);

  const latestMessageId =
    messages.length > 0
      ? messages[messages.length - 1].id
      : null;

  useEffect(() => {
    if (nearBottomRef.current) {
      scrollToBottom();
    } else {
      setShowScrollButton(true);
    }
  }, [
    latestMessageId,
    messages.length,
    scrollToBottom,
  ]);

  const handleScroll = () => {
    const container =
      scrollContainerRef.current;

    if (!container) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    nearBottomRef.current =
      distanceFromBottom < 100;

    setShowScrollButton(
      !nearBottomRef.current
    );
  };

  const refreshConversation = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  const handleSendMessage = async (
    content: string
  ) => {
    if (
      isClosed ||
      accessDenied ||
      !hasLoaded
    ) {
      throw new Error(
        "This conversation is unavailable."
      );
    }

    try {
      const newMessage =
        await sendCustomerMessage(
          ticketId,
          { content }
        );

      if (!mountedRef.current) {
        return;
      }

      requestController.current?.abort();

      requestVersion.current += 1;

      nearBottomRef.current = true;

      setMessages((previous) => {
        const updated = new Map(
          previous.map((message) => [
            message.id,
            message,
          ])
        );

        updated.set(
          newMessage.id,
          newMessage
        );

        return sortMessages(
          Array.from(updated.values())
        );
      });

      setError("");

      refreshConversation();
    } catch (requestError) {
      if (
        mountedRef.current &&
        axios.isAxiosError(requestError)
      ) {
        const statusCode =
          requestError.response?.status;

        if (statusCode === 409) {
          setServerClosed(true);

          onTicketChanged?.();
        }

        if (
          statusCode === 401 ||
          statusCode === 403 ||
          statusCode === 404
        ) {
          requestController.current?.abort();

          requestVersion.current += 1;

          setMessages([]);
          setHasLoaded(false);
          setAccessDenied(true);
          setRefreshing(false);

          onTicketChanged?.();
        }
      }

      throw requestError;
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <MessagesSquare size={23} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Support Conversation
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {messages.length}{" "}
              {messages.length === 1
                ? "message"
                : "messages"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshConversation}
          disabled={refreshing}
          aria-label="Refresh conversation"
          className="rounded-lg border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border-b border-red-100 bg-red-50 p-4"
        >
          <AlertCircle
            size={18}
            className="shrink-0 text-red-600"
          />

          <div className="flex-1">
            <p className="text-xs text-red-700">
              {error}
            </p>

            {hasLoaded && (
              <p className="mt-1 text-xs text-red-600">
                Previously loaded messages
                are displayed.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={refreshConversation}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="relative">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="h-[420px] overflow-y-auto bg-gray-50 p-4 sm:p-5"
        >
          {loading ? (
            <div className="flex h-full flex-col items-center justify-center">
              <LoaderCircle
                size={32}
                className="animate-spin text-blue-600"
              />

              <p className="mt-3 text-sm text-gray-500">
                Loading conversation...
              </p>
            </div>
          ) : !hasLoaded ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <AlertCircle
                size={35}
                className="text-gray-400"
              />

              <p className="mt-3 text-sm font-medium text-gray-700">
                Conversation unavailable
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="rounded-full bg-blue-100 p-5 text-blue-500">
                <MessageCircle size={34} />
              </div>

              <h4 className="mt-4 text-sm font-semibold text-gray-800">
                No Messages Yet
              </h4>

              <p className="mt-2 max-w-xs text-xs leading-relaxed text-gray-500">
                Send a message to provide
                additional information about
                your support request.
              </p>
            </div>
          ) : (
            <div
              role="log"
              aria-label="Support messages"
              className="space-y-5"
            >
              {messages.map(
                (message, index) => {
                  const previousMessage =
                    messages[index - 1];

                  const showDate =
                    !previousMessage ||
                    getDateKey(
                      previousMessage.created_at
                    ) !==
                    getDateKey(
                      message.created_at
                    );

                  return (
                    <Fragment key={message.id}>
                      {showDate && (
                        <div className="flex items-center gap-3 py-2">
                          <div className="h-px flex-1 bg-gray-200" />

                          <span className="rounded-full bg-gray-200 px-3 py-1 text-[11px] font-medium text-gray-500">
                            {formatMessageDate(
                              message.created_at
                            )}
                          </span>

                          <div className="h-px flex-1 bg-gray-200" />
                        </div>
                      )}

                      <CustomerMessageBubble
                        message={message}
                      />
                    </Fragment>
                  );
                }
              )}
            </div>
          )}
        </div>

        {showScrollButton && (
          <button
            type="button"
            onClick={() =>
              scrollToBottom(true)
            }
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-md"
          >
            <ArrowDown size={15} />

            Latest Messages
          </button>
        )}
      </div>

      <div className="border-t border-gray-100 p-5">
        <CustomerMessageComposer
          onSend={handleSendMessage}
          disabled={
            loading ||
            !hasLoaded ||
            accessDenied
          }
          isClosed={isClosed}
        />

        <div className="mt-4 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-500" />

          <p className="text-[11px] text-gray-400">
            Conversation refreshes automatically
            while this page is visible.
          </p>
        </div>
      </div>
    </section>
  );
}