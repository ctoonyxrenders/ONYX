"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftOutlined } from "@ant-design/icons";
import ChatMenu from "@/components/dashboard/admin/chat/ChatMenu";
import { useVisibleViewportHeight } from "@/lib/useVisibleViewportHeight";

// Desktop/tablet: conversation list (300px) beside the open conversation.
// Phones: one at a time — the list on /dashboard/admin/chat, a conversation (with a link back)
// on /dashboard/admin/chat/<id>. The whole panel fits the visible screen (.dashboard-chat).
export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useVisibleViewportHeight();
  const pathname = (usePathname() || "").replace(/\/+$/, "");
  const inConversation = pathname.startsWith("/dashboard/admin/chat/");

  return (
    <div className="chat dashboard-chat bg-white">
      <aside
        className={`${inConversation ? "hidden md:flex" : "flex"} w-full md:w-[300px] md:flex-none min-h-0 flex-col border-r border-gray-200`}
      >
        <ChatMenu />
      </aside>
      <section className={`${inConversation ? "flex" : "hidden md:flex"} flex-1 min-w-0 min-h-0 flex-col`}>
        {inConversation && (
          <Link
            href="/dashboard/admin/chat"
            className="md:hidden flex items-center gap-2 px-4 min-h-[44px] border-b border-gray-200 text-[#114046] font-medium shrink-0"
          >
            <ArrowLeftOutlined aria-hidden /> All conversations
          </Link>
        )}
        {children}
      </section>
    </div>
  );
}
