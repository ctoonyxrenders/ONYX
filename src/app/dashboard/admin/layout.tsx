"use client";

import React, { ReactNode } from "react";
import Link from "next/link";
import {
  UserOutlined,
  ProjectOutlined,
  FileTextOutlined,
  MessageOutlined,
  MailOutlined,
  BarsOutlined,
  SettingOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import DashboardShell from "@/components/dashboard/DashboardShell";

// Admin Dashboard: only the verified admin may open these pages (guard in DashboardShell);
// every admin API is also protected on the server by isLoggedIn + isAdmin.
const items = [
  { key: "/dashboard/admin/", icon: <BarsOutlined />, label: <Link href="/dashboard/admin/">Insights</Link> },
  { key: "/dashboard/admin/proposals", icon: <InboxOutlined />, label: <Link href="/dashboard/admin/proposals">Proposals</Link> },
  { key: "/dashboard/admin/clients", icon: <UserOutlined />, label: <Link href="/dashboard/admin/clients">Clients</Link> },
  { key: "/dashboard/admin/projects", icon: <ProjectOutlined />, label: <Link href="/dashboard/admin/projects">Projects</Link> },
  { key: "/dashboard/admin/invoices", icon: <FileTextOutlined />, label: <Link href="/dashboard/admin/invoices">Invoices</Link> },
  { key: "/dashboard/admin/chat", icon: <MessageOutlined />, label: <Link href="/dashboard/admin/chat">Chat</Link> },
  { key: "/dashboard/admin/invites", icon: <MailOutlined />, label: <Link href="/dashboard/admin/invites">Invites</Link> },
  { key: "/dashboard/admin/setting", icon: <SettingOutlined />, label: <Link href="/dashboard/admin/setting">Settings</Link> },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell area="admin" title="Admin Dashboard" items={items}>
      {children}
    </DashboardShell>
  );
}
