"use client";

import React, { ReactNode } from "react";
import Link from "next/link";
import {
  BarsOutlined,
  FileTextOutlined,
  MessageOutlined,
  ProjectOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import DashboardShell from "@/components/dashboard/DashboardShell";

// Client Dashboard: only a verified client may open these pages (guard in DashboardShell);
// every client API is also limited to the signed-in client's own data on the server.
const items = [
  { key: "/dashboard/client/", icon: <BarsOutlined />, label: <Link href="/dashboard/client/">Insights</Link> },
  { key: "/dashboard/client/projects", icon: <ProjectOutlined />, label: <Link href="/dashboard/client/projects">Projects</Link> },
  { key: "/dashboard/client/invoices", icon: <FileTextOutlined />, label: <Link href="/dashboard/client/invoices">Invoices</Link> },
  { key: "/dashboard/client/chat", icon: <MessageOutlined />, label: <Link href="/dashboard/client/chat">Chat</Link> },
  { key: "/dashboard/client/setting", icon: <SettingOutlined />, label: <Link href="/dashboard/client/setting">Settings</Link> },
];

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell area="client" title="Client Dashboard" items={items}>
      {children}
    </DashboardShell>
  );
}
