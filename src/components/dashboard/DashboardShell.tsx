"use client";

// Shared frame for the Admin and Client dashboards: role guard, Onyx Renders–branded sidebar
// (off-canvas drawer on phones), header and content area. Each dashboard passes its own area,
// title and menu, so their features and permissions stay separate:
// - the guard admits only the server-verified role for `area` (redirectFor), and every API
//   still checks the session and role on the server;
// - signed-out visitors go to that area's sign-in; other roles go to their own dashboard.
import React, { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Layout, Menu, ConfigProvider, Button, Badge, Alert } from "antd";
import type { MenuProps } from "antd";
import Link from "next/link";
import Image from "next/image";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/app/store/store";
import {
  LogoutOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { logout } from "@/app/store/slices/authSlice";
import { logoutUser } from "@/app/api/backend/auth";
import toast from "react-hot-toast";
import { LOGIN_PATH, redirectFor, type DashboardRole } from "@/lib/dashboardRoutes";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { useLiveConnectionStatus } from "@/hooks/useLiveConnectionStatus";
import { LIVE_STATUS_TEXT } from "@/lib/liveConnection";
import { currentPushEndpoint, listenForNotificationOpen, turnPushOff } from "@/lib/pushNotifications";
import { SESSION_ENDED_EVENT } from "@/lib/sessionExpiry";

const { Header, Content, Sider } = Layout;

// Onyx Renders palette (globals.css): brand teal #114046, light neutral #bac3c8.
export const BRAND = "#114046";

type DashboardShellProps = {
  area: DashboardRole;
  title: string; // "Client Dashboard" / "Admin Dashboard"
  items: NonNullable<MenuProps["items"]>;
  children: ReactNode;
};

export default function DashboardShell({ area, title, items, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector((state: RootState) => state.auth);

  const [collapsed, setCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const home = `/dashboard/${area}`;
  // Unread chat messages (badge) + in-app alerts, once this role's session is confirmed.
  const unread = useChatNotifications(area, !loading && isAuthenticated && user?.role === area);
  // Live chat connection (5C-2A): a subtle banner when the session needs renewing, or after a
  // longer outage; nothing for brief blips. Cleared by a successful reconnect.
  const live = useLiveConnectionStatus(!loading && isAuthenticated && user?.role === area);
  // "Sign in again": forget this browser's local sign-in and open the login page. Deliberately not
  // the full logout (which also turns off this device's desktop notifications).
  const signInAgain = () => {
    try {
      localStorage.removeItem("token");
    } catch {
      /* storage unavailable */
    }
    dispatch(logout());
    router.replace(LOGIN_PATH[area]);
  };
  // The session ended elsewhere (signed out in another tab, password change, two-step turned on):
  // an API call got 401 → reuse "Sign in again" once, instead of pages failing with "Invalid token".
  const signedInRef = React.useRef(false);
  signedInRef.current = !loading && isAuthenticated && !!user;
  const signInAgainRef = React.useRef(signInAgain);
  signInAgainRef.current = signInAgain;
  useEffect(() => {
    const onEnded = () => {
      if (!signedInRef.current) return;
      signedInRef.current = false;
      toast("Your session has ended. Please sign in again.");
      signInAgainRef.current();
    };
    window.addEventListener(SESSION_ENDED_EVENT, onEnded);
    return () => window.removeEventListener(SESSION_ENDED_EVENT, onEnded);
  }, []);
  const menuItems = React.useMemo(
    () =>
      items.map((item) => {
        if (!item || !("key" in item) || !String(item.key).replace(/\/$/, "").endsWith("/chat") || !unread) return item;
        const it = item as { icon?: React.ReactNode; label?: React.ReactNode };
        const label = `${unread > 99 ? "99+" : unread} unread`;
        return {
          ...item,
          icon: <Badge count={unread} size="small" offset={[6, -2]} aria-label={label} style={{ backgroundColor: BRAND }}>{it.icon}</Badge>,
          label: <span>{it.label} <span className="sr-only">({label})</span></span>,
        } as typeof item;
      }),
    [items, unread]
  );

  // Only the verified role for this area may stay. replace (not push) so Back does not return
  // to a page this user may not see.
  useEffect(() => {
    if (loading) return;
    const target = redirectFor(area, isAuthenticated && !!user, user?.role);
    if (target) router.replace(target);
  }, [area, isAuthenticated, user, loading, router]);

  // A desktop-notification click reuses this tab (Phase 4J): the push worker focuses it and, when it
  // can't navigate it directly, asks it to open the chat — no second tab.
  useEffect(() => listenForNotificationOpen((path) => {
    if (path !== window.location.pathname) router.replace(path); // replace, like the shell's other navigation
  }), [router]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!isMobile || collapsed) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCollapsed(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobile, collapsed]);

  const basePath = React.useMemo(() => {
    if (!pathname) return "";
    const parts = pathname.split("/").filter(Boolean);
    if (parts[1] === "admin" && parts[2] === "insights") return "/dashboard/admin/"; // month pages belong to Insights
    return parts.length >= 3 ? `/${parts[0]}/${parts[1]}/${parts[2]}` : pathname;
  }, [pathname]);
  const isChat = !!pathname?.startsWith(`${home}/chat`);

  const handleLogout = async () => {
    // Desktop notifications stop for this browser first (shared computers), best effort; its push
    // address also goes with the logout so the server removes this device even if that didn't finish.
    const endpoint = await Promise.race([currentPushEndpoint().catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 1000))]);
    await Promise.race([turnPushOff().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
    const res = await logoutUser(endpoint);
    if (res.success) {
      dispatch(logout());
      localStorage.removeItem("token");
      router.replace(LOGIN_PATH[area]);
    } else {
      toast.error("Logout failed. Please try again.");
    }
  };

  // Nothing of the dashboard renders until the session check confirms this role.
  if (loading) return null;
  if (!isAuthenticated || !user || user.role !== area) return null;

  const drawerOpen = isMobile && !collapsed;

  return (
    <ConfigProvider
      theme={{
        components: {
          Menu: {
            darkItemBg: BRAND,
            darkItemColor: "rgba(255, 255, 255, 0.85)",
            darkItemHoverBg: "rgba(255, 255, 255, 0.10)",
            darkItemHoverColor: "#ffffff",
            darkItemSelectedBg: "#ffffff",
            darkItemSelectedColor: BRAND,
            itemHeight: 48,
            itemBorderRadius: 10,
            itemMarginInline: 8,
            iconSize: 18,
            collapsedIconSize: 18,
            fontSize: 15,
          },
        },
      }}
    >
      <Layout style={{ minHeight: "100vh" }} className="relative">
        {/* Overlay behind the mobile drawer */}
        {drawerOpen && (
          <div
            aria-hidden
            onClick={() => setCollapsed(true)}
            style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.35)", zIndex: 998 }}
          />
        )}

        <Sider
          width={256}
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          trigger={null}
          className="dash-sider"
          style={{
            background: BRAND,
            transition: "all 0.3s ease",
            // Phones: an off-canvas drawer the height of the visible screen.
            // Larger screens: sticks to the viewport so Log out is always in reach.
            position: isMobile ? "fixed" : "sticky",
            top: 0,
            bottom: isMobile ? 0 : undefined,
            height: isMobile ? undefined : "100dvh",
            left: collapsed && isMobile ? "-256px" : "0",
            zIndex: 999,
          }}
        >
          <div className="flex h-full flex-col">
            {/* Brand header */}
            <div
              className="flex shrink-0 items-center justify-between gap-2 px-4"
              style={{ height: 64, borderBottom: "1px solid rgba(255,255,255,0.12)" }}
            >
              <Link
                href={`${home}/`}
                className="flex min-w-0 items-center gap-3 text-white no-underline"
                aria-label={`Onyx Renders ${title.toLowerCase()}`}
              >
                <Image src="/logo/logo-without-text-white.svg" alt="" width={32} height={32} className="shrink-0" />
                {!collapsed && (
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-base font-semibold text-white">Onyx Renders</span>
                    <span className="block text-xs" style={{ color: "rgba(255,255,255,0.75)" }}>{title}</span>
                  </span>
                )}
              </Link>
              {drawerOpen && (
                <Button
                  type="text"
                  aria-label="Close menu"
                  icon={<CloseOutlined style={{ color: "#fff" }} />}
                  onClick={() => setCollapsed(true)}
                  className="!h-11 !w-11 shrink-0 hover:!bg-white/10"
                />
              )}
            </div>

            <nav aria-label={title} className="min-h-0 flex-1 overflow-y-auto py-3">
              <Menu
                theme="dark"
                mode="inline"
                items={menuItems}
                selectedKeys={[basePath]}
                onClick={() => isMobile && setCollapsed(true)}
                style={{ borderRight: 0, background: "transparent" }}
              />
            </nav>

            {/* Log out: same look as the menu, pinned to the bottom of the sidebar */}
            <div className="shrink-0 p-2" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className={`flex h-12 w-full items-center gap-3 rounded-[10px] px-4 text-[15px] transition-colors hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}
                style={{ color: "rgba(255,255,255,0.85)" }}
              >
                <LogoutOutlined style={{ fontSize: 18 }} aria-hidden />
                {!collapsed && <span>Log out</span>}
              </button>
            </div>
          </div>
        </Sider>

        <Layout className="min-w-0">
          <Header
            style={{
              background: "#fff",
              padding: "0 8px 0 4px",
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              position: "sticky",
              top: 0,
              zIndex: 10,
            }}
          >
            <Button
              type="text"
              aria-label={collapsed ? "Open menu" : "Close menu"}
              aria-expanded={!collapsed}
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="!h-11 !w-11"
              style={{ color: BRAND, fontSize: 18 }}
            />
            <h1 className="m-0 truncate text-lg font-semibold" style={{ color: BRAND }}>
              {title}
            </h1>
          </Header>
          {/* Chat fills the area edge to edge (its own height rule); other pages keep the padding. */}
          {live !== "ok" && (
            <Alert
              banner
              role="status"
              type={live === "auth" ? "warning" : "info"}
              message={LIVE_STATUS_TEXT[live]}
              action={live === "auth" ? <Button size="small" onClick={signInAgain}>Sign in again</Button> : undefined}
            />
          )}
          <Content className={isChat ? "p-0 min-w-0" : "sm:p-4 p-1 min-w-0"}>{children}</Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
