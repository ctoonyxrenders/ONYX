"use client";

import React, { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Typography, Skeleton } from "antd";
import {
  UserOutlined,
  ProjectOutlined,
  FileDoneOutlined,
  FileSyncOutlined,
  DollarOutlined,
  MailOutlined,
} from "@ant-design/icons";
import { getAdminInsightsApi } from "@/app/api/backend/admin";
import { AdminInsightsApiResponse } from "@/types/api";
import { formatMoney, withAllCurrencies } from "@/lib/currency";
import MonthlyInsights from "@/components/dashboard/admin/insights/MonthlyInsights";

const { Title } = Typography;

const DashboardPage = () => {
  const [insights, setInsights] = useState<AdminInsightsApiResponse | null>(null);
  const [loading, setLoading] = useState(true); // 👈 track loading

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const res = await getAdminInsightsApi();
        if (res?.success) {
          setInsights(res.data);
        } else {
          console.error("Failed to fetch admin insights:", res?.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  const data = {
    clients: insights?.clients || 0,
    projects: insights?.projects?.total || 0,
    completedProjects: insights?.projects?.completed || 0,
    ongoingProjects: insights?.projects?.ongoing || 0,
    totalInvoices: insights?.invoices?.total || 0,
    completedInvoices: insights?.invoices?.completed || 0,
    pendingInvoices: insights?.invoices?.pending || 0,
    paymentsByCurrency: insights?.payments?.byCurrency || [],
    totalInvites: insights?.invites?.total || 0,
    acceptedInvites: insights?.invites?.accepted || 0,
    pendingInvites: insights?.invites?.pending || 0,
    expiredInvites: insights?.invites?.expired || 0,
  };

  // Every supported currency gets a row (zeros included), then any other code in the data.
  const paymentRows = withAllCurrencies(data.paymentsByCurrency.map((p) => p.currency)).map(
    (code) => data.paymentsByCurrency.find((p) => p.currency === code) ?? { currency: code, count: 0, total: 0, paid: 0, unpaid: 0, paidOnDeleted: 0 }
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Title level={3} className="mb-6 text-center">
        Dashboard Overview
      </Title>

      {/* Monthly insights: this month vs last, and monthly trends by year (UTC calendar months) */}
      <MonthlyInsights />

      <Row gutter={[16, 16]}>
        {/* Clients & Projects */}
        <Col xs={24} lg={12}>
          <Card className="shadow-lg rounded-xl">
            <Title level={4}>👥 Clients & Projects</Title>
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic title="Total Clients" value={data.clients} prefix={<UserOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Total Projects" value={data.projects} prefix={<ProjectOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Completed Projects" value={data.completedProjects} prefix={<FileDoneOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Ongoing Projects" value={data.ongoingProjects} prefix={<FileSyncOutlined />} />
                </Col>
              </Row>
            )}
          </Card>
        </Col>

        {/* Invoices */}
        <Col xs={24} lg={12}>
          <Card className="shadow-lg rounded-xl">
            <Title level={4}>🧾 Invoices</Title>
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic title="Total Invoices" value={data.totalInvoices} prefix={<FileDoneOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Completed Invoices" value={data.completedInvoices} prefix={<FileDoneOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Pending Invoices" value={data.pendingInvoices} prefix={<FileSyncOutlined />} />
                </Col>
              </Row>
            )}
          </Card>
        </Col>

        {/* Payments */}
        <Col xs={24} lg={12}>
          <Card className="shadow-lg rounded-xl">
            <Title level={4}>💰 Payments</Title>
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              // One row per currency: amounts in different currencies are never added together.
              <div className="overflow-x-auto">
                {/* Phones: one block per currency (four columns don't fit); tablet and up: the table */}
                <ul className="m-0 list-none divide-y divide-gray-100 p-0 text-sm sm:hidden" aria-label="Payments by currency">
                  {paymentRows.map((p) => (
                    <li key={p.currency} className={`py-2${p.count ? "" : " text-gray-500"}`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold">{p.currency}</span>
                        <span className="whitespace-nowrap">Total {formatMoney(p.total, p.currency)}</span>
                      </div>
                      <div className="flex flex-wrap justify-end gap-x-3 text-xs">
                        <span className={`whitespace-nowrap${p.count ? " text-green-700" : ""}`}>Paid {formatMoney(p.paid, p.currency)}</span>
                        <span className={`whitespace-nowrap${p.count ? " text-amber-700" : ""}`}>Unpaid {formatMoney(p.unpaid, p.currency)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <table className="hidden w-full text-left text-sm sm:table">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="py-1 pr-3 font-medium"><DollarOutlined /> Currency</th>
                      <th className="py-1 pr-3 font-medium">Total</th>
                      <th className="py-1 pr-3 font-medium">Paid</th>
                      <th className="py-1 font-medium">Unpaid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentRows.map((p) => (
                      <tr key={p.currency} className={`border-t border-gray-100${p.count ? "" : " text-gray-500"}`}>
                        <td className="py-1.5 pr-3 font-semibold">{p.currency}</td>
                        <td className="py-1.5 pr-3 whitespace-nowrap">{formatMoney(p.total, p.currency)}</td>
                        <td className={`py-1.5 pr-3 whitespace-nowrap${p.count ? " text-green-700" : ""}`}>{formatMoney(p.paid, p.currency)}</td>
                        <td className={`py-1.5 whitespace-nowrap${p.count ? " text-amber-700" : ""}`}>{formatMoney(p.unpaid, p.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.paymentsByCurrency.some((p) => (p.paidOnDeleted || 0) > 0) && (
                  <p className="mt-2 text-xs text-gray-500">
                    Paid includes payments received on invoices of since-deleted projects:{" "}
                    {data.paymentsByCurrency
                      .filter((p) => (p.paidOnDeleted || 0) > 0)
                      .map((p) => formatMoney(p.paidOnDeleted as number, p.currency))
                      .join(", ")}
                    .
                  </p>
                )}
                {data.paymentsByCurrency.length === 0 && <p className="mt-2 text-xs text-gray-500">No invoices yet.</p>}
              </div>
            )}
          </Card>
        </Col>

        {/* Invites */}
        <Col xs={24} lg={12}>
          <Card className="shadow-lg rounded-xl">
            <Title level={4}>📨 Invites</Title>
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic title="Total Invites" value={data.totalInvites} prefix={<MailOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Accepted" value={data.acceptedInvites} prefix={<MailOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Pending" value={data.pendingInvites} prefix={<MailOutlined />} />
                </Col>
                <Col span={12}>
                  <Statistic title="Expired" value={data.expiredInvites} prefix={<MailOutlined />} />
                </Col>
              </Row>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
