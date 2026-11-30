import {
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
} from "react";

import {
  Send,
  LoaderCircle,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

import {
  CUSTOMER_MESSAGE_MAX_LENGTH,
} from "../../../types/customerMessage.types";

import {
  getApiErrorMessage,
} from "../../../utils/apiError";

interface CustomerMessageComposerProps {
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
  isClosed?: boolean;
}

export default function CustomerMessageComposer({
  onSend,
  disabled = false,
  isClosed = false,
}: CustomerMessageComposerProps) {
  const [content, setContent] =
    useState("");

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const submissionLock = useRef(false);

  const trimmedContent = content.trim();

  const canSend =
    !disabled &&
    !isClosed &&
    !sending &&
    trimmedContent.length > 0 &&
    trimmedContent.length <=
      CUSTOMER_MESSAGE_MAX_LENGTH;

  const submitMessage = async () => {
    if (
      submissionLock.current ||
      !canSend
    ) {
      return;
    }

    submissionLock.current = true;

    setSending(true);
    setError("");

    try {
      await onSend(trimmedContent);

      setContent("");
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError)
      );
    } finally {
      submissionLock.current = false;
      setSending(false);
    }
  };

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    void submitMessage();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      (event.ctrlKey || event.metaKey)
    ) {
      event.preventDefault();

      void submitMessage();
    }
  };

  if (isClosed) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <LockKeyhole
          size={20}
          className="shrink-0 text-gray-500"
        />

        <div>
          <p className="text-sm font-semibold text-gray-700">
            This ticket is closed
          </p>

          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            You can view the conversation,
            but new messages cannot be sent.
            Create a new support ticket if
            you need further assistance.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3"
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3"
        >
          <AlertCircle
            size={18}
            className="shrink-0 text-red-600"
          />

          <div>
            <p className="text-xs text-red-700">
              {error}
            </p>

            <p className="mt-1 text-xs text-red-600">
              Refresh the conversation before
              retrying a timed-out message.
            </p>
          </div>
        </div>
      )}

      <label
        htmlFor="customer-message"
        className="block text-sm font-medium text-gray-700"
      >
        Your Message
      </label>

      <textarea
        id="customer-message"
        value={content}
        rows={4}
        maxLength={CUSTOMER_MESSAGE_MAX_LENGTH}
        disabled={disabled || sending}
        placeholder="Type your message here..."
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          setContent(event.target.value);
          setError("");
        }}
        className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-gray-400">
            {content.length} /{" "}
            {CUSTOMER_MESSAGE_MAX_LENGTH}
          </p>

          <p className="mt-1 hidden text-[11px] text-gray-400 sm:block">
            Ctrl or Cmd + Enter to send
          </p>
        </div>

        <button
          type="submit"
          disabled={!canSend}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
              />

              Sending...
            </>
          ) : (
            <>
              <Send size={16} />

              Send Message
            </>
          )}
        </button>
      </div>

      <p className="text-[11px] text-gray-400">
        Do not share passwords, payment card
        information or access tokens.
      </p>
    </form>
  );
}