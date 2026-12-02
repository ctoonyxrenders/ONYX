"use client";
import { errorSummary } from "@/lib/safeLog";
import { PaymentStateTag } from "@/components/dashboard/shared/PaymentStateTag";
import { MessageSafetyWarning } from "@/components/dashboard/shared/ChatSafety";

import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Badge,
  Space,
  Dropdown,
  Descriptions,
  Grid,
} from "antd";
import {
  EllipsisOutlined,
  EyeOutlined,
  DownloadOutlined,
  DollarCircleOutlined,
} from "@ant-design/icons";
import { formatMoney, isSupportedCurrency } from "@/lib/currency";
import { localDayDate } from "@/lib/calendarDate"; // calendar days: the same day in every time zone
import type { MenuProps } from "antd";
import { ColumnsType } from "antd/es/table";
import {
  getInvoices,
  makePayment,
  updateInvoiceStatus,
} from "@/app/api/backend/client";
import { PaymentRequestData } from "@/types/api";
import { Invoice } from "@/types/api";
import toast from "react-hot-toast";
import { downloadInvoicePdf } from "@/lib/invoiceDownload";

const InvoiceList = () => {
  const [list, setList] = useState<Invoice[]>([]);
  const [selectedRow, setSelectedRow] = useState<Invoice>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  // Phones (<576px): compact table, details stacked label-over-value. Tablets (<992px, e.g. 768px):
  // details in one column. Wider: the original two-column layout.
  const screens = Grid.useBreakpoint();
  const narrow = screens.sm === false;
  const wide = screens.lg === true;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getInvoices();

        if (res?.success) {
          let invoices: Invoice[] = [];
          if (Array.isArray(res.data)) {
            invoices = res.data;
          }
          if (res.data?.data && Array.isArray(res.data.data)) {
            invoices = res.data.data;
          }
          setList(invoices);
        } else {
          console.error("Failed to fetch invoices:", res?.message);
        }
      } catch (error) {
        console.error("Error fetching invoices:", errorSummary(error));
      }
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: Invoice["status"]) => {
    const statusMap: Record<
      Invoice["status"],
      "success" | "warning" | "processing"
    > = {
      paid: "success",
      unpaid: "warning",
    };

    return (
      <Space className="capitalize">
        <Badge status={statusMap[status]} />
        {status}
      </Space>
    );
  };

  const viewDetails = (record: Invoice) => {
    setIsModalVisible(true);
    setSelectedRow(record);
  };
  // The permanent number stored on the invoice; never derived from list position.
  const invoiceNumberOf = (record: Invoice) => record.invoiceNumber || "—";

  // PDF made by the server from this client's own invoice.
  const handleDownload = async (record: Invoice) => {
    const id = toast.loading("Preparing your invoice…");
    const r = await downloadInvoicePdf("client", record);
    if (r.ok) toast.success(`Downloaded ${r.fileName}`, { id });
    else toast.error(r.message, { id });
  };

  const handlePayment = async (record: Invoice) => {
    try {
      // The server charges the amount and currency stored on the invoice; these are informational.
      const payload: PaymentRequestData = {
        amount: record.amount,
        projectName: record.projectId?.title || "",
        id: record._id,
      };
      const res = await makePayment(payload);

      if (res?.success) {
        window.location.href = res.data?.url || "/";
      } else {
        console.error("Payment initiation failed:", res?.message);
        // P3: tell the client why (e.g. "Too many payment attempts…", or the invoice is already paid)
        toast.error(res?.message || "Couldn't start the payment. Please try again.");
      }
    } catch (error) {
      console.error("Error during payment initiation:", errorSummary(error));
    }
  };

  const columns: ColumnsType<Invoice> = [
    {
      title: "Invoice #",
      dataIndex: "invoiceNumber",
      render: (_: string, record: Invoice) => (
        <span className="whitespace-nowrap">{invoiceNumberOf(record)}</span>
      ),
    },

    {
      title: "Project Title",
      dataIndex: "projectTitle",
      render: (_: Invoice, record: Invoice) => {
        // Phones and tablets: one line, truncated (full title on hover and in View Details) so the
        // amount stays in view.
        const title = record.projectId?.title || "N/A";
        return wide ? (
          <span>{title}</span>
        ) : (
          <span className={`block truncate ${narrow ? "max-w-[140px]" : "max-w-[240px]"}`} title={title}>{title}</span>
        );
      },
    },
    {
      title: "Amount",
      dataIndex: "amount",
      render: (amount: number, record: Invoice) => (
        <span className="whitespace-nowrap">{formatMoney(amount, record.currency)}</span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status: string, row: Invoice) => {
        const baseClass =
          "capitalize min-w-[110px] text-center rounded-full px-4 py-1.5 text-sm font-medium flex items-center justify-center border shadow-sm";

        let badgeProps = {
          text: status ? status.charAt(0).toUpperCase() + status.slice(1) : "-",
          status: "default" as
            | "success"
            | "error"
            | "processing"
            | "default"
            | "warning",
          className: baseClass,
        };

        switch (status?.toLowerCase()) {
          case "paid":
            badgeProps = {
              ...badgeProps,
              status: "success",
              className: `${baseClass} border-green-300 bg-green-50 text-green-700`,
            };
            break;
          case "unpaid":
            badgeProps = {
              ...badgeProps,
              status: "warning",
              className: `${baseClass} border-yellow-300 bg-yellow-50 text-yellow-700`,
            };
            break;
          default:
            badgeProps = {
              ...badgeProps,
              status: "default",
              className: `${baseClass} border-gray-300 bg-gray-50 text-gray-700`,
            };
            break;
        }

        return (
          <div className="flex flex-col items-start">
            <Badge {...badgeProps} />
            <PaymentStateTag invoice={row} />
          </div>
        );
      },
    },

    {
      title: "Actions",
      dataIndex: "actions",
      fixed: "right", // stays visible while the table scrolls sideways on small screens
      width: 80,
      render: (_: any, record: Invoice) => {
        const menuItems: NonNullable<MenuProps["items"]> = [
          {
            key: "view",
            label: (
              <span>
                <EyeOutlined /> View Details
              </span>
            ),
          },
          {
            key: "download",
            label: (
              <span>
                <DownloadOutlined /> Download
              </span>
            ),
          },
        ];

        // Add Make Payment only if status is not "paid"
        // Online payment only in one of the supported currencies (the server refuses others too).
        if (record.status !== "paid") {
          const payable = isSupportedCurrency(String(record.currency || "").toUpperCase());
          menuItems.push({
            key: "payment",
            disabled: !payable,
            label: payable ? (
              <span>
                <DollarCircleOutlined /> Make Payment
              </span>
            ) : (
              <span>
                <DollarCircleOutlined /> Online payment not available — please contact us
              </span>
            ),
          });
        }

        return (
          // Actions run from the whole menu row (easy to tap on phones), not just its text.
          <Dropdown
            menu={{
              items: menuItems,
              onClick: ({ key }) => {
                if (key === "view") viewDetails(record);
                if (key === "payment") handlePayment(record); // disabled items never fire
                if (key === "download") handleDownload(record);
              },
            }}
            trigger={["click"]}
          >
            <Button icon={<EllipsisOutlined />} title="Actions" aria-label="Invoice actions" />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={list}
        rowKey="_id"
        scroll={{ x: "max-content" }}
        size={narrow ? "small" : "middle"}
        pagination={{ responsive: true, showSizeChanger: false, size: narrow ? "small" : "default" }}
      />

      <Modal
        title={
          <span className="text-xl font-semibold">🧾 Invoice Details</span>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setIsModalVisible(false)}
          >
            Close
          </Button>,
        ]}
        width={800}
        centered={narrow}
      >
        {selectedRow && (
          <div className={narrow ? "p-0" : "p-4"}>
            <Descriptions
              bordered
              column={wide ? 2 : 1}
              layout={narrow ? "vertical" : "horizontal"}
              size={narrow ? "small" : "middle"}
              styles={{
                label: { fontWeight: 600, ...(narrow ? {} : { width: wide ? "180px" : "140px" }) },
                content: { background: "#fafafa", overflowWrap: "anywhere" },
              }}
            >
              <Descriptions.Item label="Invoice Number" span={wide ? 2 : 1}>
                <span className="text-lg font-semibold">
                  {invoiceNumberOf(selectedRow)}
                </span>
              </Descriptions.Item>

              <Descriptions.Item label="Project Title" span={wide ? 2 : 1}>
                {selectedRow.projectId?.title || "N/A"}
              </Descriptions.Item>

              <Descriptions.Item label="Amount">
                <span className="text-green-600 font-bold text-lg">
                  {formatMoney(selectedRow.amount, selectedRow.currency, { withCode: true })}
                </span>
              </Descriptions.Item>

              <Descriptions.Item label="Status">
                {getStatusBadge(selectedRow.status)}
              </Descriptions.Item>

              <Descriptions.Item label="Issue Date">
                {localDayDate(selectedRow.issueDate)?.toLocaleDateString() ?? "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Due Date">
                {localDayDate(selectedRow.dueDate)?.toLocaleDateString() ?? "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Description" span={wide ? 2 : 1}>
                <MessageSafetyWarning warning={selectedRow.safetyWarning} />
                {selectedRow.description || (
                  <span style={{ color: "#999", fontStyle: "italic" }}>
                    No description provided
                  </span>
                )}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </>
  );
};

export default InvoiceList;
