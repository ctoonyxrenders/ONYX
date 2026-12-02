"use client";
// Chat safety notice + compact recipient warning (Phase 5C-1, compact design). Purely
// presentational: whether anything is shown is decided by the server (sanitised in
// src/lib/chatSafety.ts). The warning is a small flag ABOVE the message — the message itself,
// its time, sender and the chat background stay exactly as they are.
import React, { useId, useState } from "react";
import { Alert } from "antd";
import { ExclamationCircleFilled, WarningFilled } from "@ant-design/icons";
import { SAFETY_NOTICE, safetyWarningCopy, type SafetyWarning } from "@/lib/chatSafety";

export function ChatSafetyNotice() {
  return <Alert type="info" showIcon message={SAFETY_NOTICE} style={{ margin: "8px 12px", fontSize: 13 }} role="note" />;
}

// High → red icon + "Possible scam"; medium → amber icon + "Be careful". The text is always there
// (colour is never the only signal); "Why?" opens the plain-language reasons and the disclaimer.
export function MessageSafetyWarning({ warning }: { warning?: SafetyWarning }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const copy = safetyWarningCopy(warning);
  if (!copy || !warning) return null;
  const high = warning.severity === "warning";
  const tone = high
    ? "text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40"
    : "text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40";
  return (
    <div className="onyx-safety-flag my-1 max-w-full" data-severity={warning.severity}>
      <div className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs leading-5 ${tone}`} role="status">
        {high ? <WarningFilled aria-hidden="true" /> : <ExclamationCircleFilled aria-hidden="true" />}
        <span className="font-semibold">{copy.label}</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          className="cursor-pointer rounded bg-transparent p-0 text-xs font-medium underline underline-offset-2 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Hide" : "Why?"}
        </button>
      </div>
      <div id={panelId} hidden={!open} className="mt-1 max-w-prose rounded-md border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
        <ul className="m-0 list-disc pl-4">
          {copy.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="mb-0 mt-1 opacity-80">{copy.note}</p>
      </div>
    </div>
  );
}
