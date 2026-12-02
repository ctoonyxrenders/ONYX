"use client";

import React from "react";
import { useVisibleViewportHeight } from "@/lib/useVisibleViewportHeight";

// The chat fills exactly the visible screen below the dashboard header (see .dashboard-chat in
// globals.css); the page does not scroll, only the message list does.
export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useVisibleViewportHeight();
  return <div className="chat dashboard-chat bg-white">{children}</div>;
}
