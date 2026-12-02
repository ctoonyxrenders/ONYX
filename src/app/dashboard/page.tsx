"use client";

// /dashboard: no role picker. Signed-in users go to the dashboard of their verified role;
// everyone else goes to the client sign-in. The admin signs in at /dashboard/login?role=admin.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store/store";
import { homeFor, LOGIN_PATH } from "@/lib/dashboardRoutes";

export default function DashboardEntry() {
  const router = useRouter();
  const { isAuthenticated, user, loading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (loading) return; // wait for the session check
    router.replace(isAuthenticated && user ? homeFor(user.role) : LOGIN_PATH.client);
  }, [isAuthenticated, user, loading, router]);

  return null; // the global loading overlay covers the redirect
}
