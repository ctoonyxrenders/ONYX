"use client";
// A small tag next to the existing "Paid" badge when a Stripe payment was later refunded or
// disputed. Nothing is shown for a normal payment. Text only (React-escaped).
import React from "react";
import { Tag, Tooltip } from "antd";
import { paymentStateOf } from "@/lib/paymentState";

export function PaymentStateTag({ invoice, state }: { invoice?: unknown; state?: ReturnType<typeof paymentStateOf> }) {
  const s = state !== undefined ? state : paymentStateOf(invoice);
  if (!s) return null;
  const tag = (
    <Tag color={s.color} className="m-0 mt-1 text-[11px]" data-payment-state={s.key}>
      {s.label}
    </Tag>
  );
  return s.detail ? <Tooltip title={s.detail}>{tag}</Tooltip> : tag;
}
