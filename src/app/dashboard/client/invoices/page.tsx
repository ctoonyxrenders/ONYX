'use client';

import React from "react";
import { Card, Grid } from "antd";
import InvoiceList from "@/components/dashboard/client/InvoiceList";

const InvoicesPage = () => {
  const screens = Grid.useBreakpoint();
  return (
    // Less padding on phones so the invoice table gets the width.
    <Card styles={{ body: { padding: screens.sm === false ? 12 : 24 } }}>
      <InvoiceList />
    </Card>
  );
};

export default InvoicesPage;