// Wrap every Bklit UI chart in <OnyxChartTheme>: it applies the Onyx Renders chart theme to this
// container only (see onyx-chart-theme.css), so the rest of the page — Ant Design included — is
// untouched.
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./onyx-chart-theme.css";

export function OnyxChartTheme({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("onyx-chart", className)}>{children}</div>;
}
