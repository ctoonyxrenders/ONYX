"use client";
// The delivery state of one of MY messages (see lib/chatDelivery.ts): every state except
// "Sending…" is confirmed by the server. "Not sent" offers a safe Retry (same browser id — the
// server never stores the message twice).
import { CheckOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";
import { STATUS_TEXT, type DeliveryState } from "@/lib/chatDelivery";

const BRAND = "#114046";

export default function MessageStatus({ state, error, onRetry }: { state: DeliveryState; error?: string; onRetry?: () => void }) {
  if (state === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-red-600" role="status">
        <Tooltip title={error}>
          <span className="inline-flex items-center gap-1">
            <ExclamationCircleOutlined aria-hidden /> {STATUS_TEXT.failed}
          </span>
        </Tooltip>
        {onRetry && (
          <button type="button" onClick={onRetry} className="rounded px-1 font-medium text-[#114046] underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#114046]">
            Retry
          </button>
        )}
      </span>
    );
  }
  const icon =
    state === "sending" ? <ClockCircleOutlined aria-hidden /> : state === "sent" ? <CheckOutlined aria-hidden /> : (
      <span className="relative inline-flex w-[18px]" aria-hidden>
        <CheckOutlined />
        <CheckOutlined className="absolute left-[5px]" />
      </span>
    );
  return (
    <span
      className="inline-flex items-center gap-1 text-xs"
      style={{ color: state === "read" ? BRAND : "#6b7280", fontWeight: state === "read" ? 600 : 400 }}
      aria-label={`Message ${STATUS_TEXT[state].replace("…", "").toLowerCase()}`}
      title={STATUS_TEXT[state]}
    >
      {icon} {STATUS_TEXT[state]}
    </span>
  );
}
