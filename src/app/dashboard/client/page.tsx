'use client'; // Remove if you're in the pages directory

import React from "react";

import { ProjectInsightsCards } from "@/components/dashboard/AnnualStatsCard";
import DashboardLayout from "@/components/layout/DashboardLayout";

const DashboardPage = () => {
  return (
      // No outer Row/Col: a gutter on a single full-width column added -8px side margins, which
      // made the page scroll sideways on phones. The cards lay out their own grid.
      <ProjectInsightsCards />
  );
};

export default DashboardPage;
