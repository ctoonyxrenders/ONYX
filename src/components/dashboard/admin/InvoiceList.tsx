"use client";
import { errorSummary } from "@/lib/safeLog";
import { PaymentStateTag } from "@/components/dashboard/shared/PaymentStateTag";

import React, { useState, useEffect, useRef } from "react";
import {
  App,
  Table,
  Input,
  Button,
  Modal,
  Form,
  Badge,
  Space,
  Select,
  Avatar,
  Dropdown,
  Tooltip,
  DatePicker,
  InputNumber,
  Spin,
  Alert,
  Descriptions,
  Grid,
} from "antd";
import {
  PlusCircleOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EllipsisOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { currencyOptions, formatMoney, isSupportedCurrency } from "@/lib/currency";
import { formatDay, fromPickerDay, toPickerDay } from "@/lib/calendarDate";
import { amountProblem, invoiceEditPayload, termProblem } from "@/lib/invoiceForm";
import { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { downloadInvoicePdf } from "@/lib/invoiceDownload";
import { Invoice, InvoiceResponse } from "@/types/api";
import {
  deleteInvoice,
  editInvoice,
  getInvoices,
  getAllProjects,
  sendInvoiceMessage,
} from "@/app/api/backend/admin";
import { createInvoice } from "../../../app/api/backend/admin";
import { motion } from "framer-motion";

type ModalMode = "add" | "view" | "edit";

interface Project {
  _id: string;
  title: string;
  // Add other project properties as needed
}

const InvoiceList = () => {
  const { message } = App.useApp(); // themed messages (static message.* can't read context)
  const [invoiceList, setInvoiceList] = useState<Invoice[]>([]);
  // Phones (below antd's sm breakpoint): project shown under the invoice number and a single
  // actions button, so the number and amount fit on screen next to the pinned actions.
  const screens = Grid.useBreakpoint();
  const compact = screens.sm === false;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [deleteInvoiceModalVisible, setDeleteInvoiceModalVisible] = useState<{
    visible: boolean;
    invoice: Invoice | null;
  }>({
    visible: false,
    invoice: null,
  });
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("add");
  const [projects, setProjects] = useState<Project[]>([]); // Add projects state
  const [projectsLoading, setProjectsLoading] = useState(false); // Add loading state for projects

  // Enhanced loading states
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);
  // One id per "Add invoice" form: re-submitting the same form (e.g. after a timeout) returns the
  // invoice already created instead of creating a second one.
  const createRequestId = useRef<string | undefined>(undefined);
  const [isUpdatingInvoice, setIsUpdatingInvoice] = useState(false);
  const [isDeletingInvoice, setIsDeletingInvoice] = useState(false);

  const [form] = Form.useForm();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalInvoices, setTotalInvoices] = useState(0);

  // Fetch projects function
  const fetchProjects = async () => {
    try {
      setProjectsLoading(true);
      let allProjects: Project[] = [];
      let currentPage = 1;
      let hasMore = true;
      const limit = 100; // Fetch 100 projects per page

      // Keep fetching until we get all projects
      while (hasMore) {
        const response = await getAllProjects(currentPage, limit);

        if (response.success && response.data) {
          const projectsData = Array.isArray(response.data)
            ? response.data
            : [];

          // Convert ProjectApiResponse to Project format
          const formattedProjects = projectsData.map((project: any) => ({
            _id: project._id,
            title: project.title || project.name || `Project ${project._id}`,
            // Add other fields you might need
          }));

          allProjects = [...allProjects, ...formattedProjects];

          // Check if we have more pages
          if (projectsData.length < limit) {
            hasMore = false;
          } else {
            currentPage++;
          }

          // Safety check to prevent infinite loop
          if (currentPage > 50) {
            // Max 5000 projects (50 * 100)
            console.warn("Reached maximum page limit while fetching projects");
            hasMore = false;
          }
        } else {
          hasMore = false;
          if (currentPage === 1) {
            // Only throw error if first page fails
            throw new Error(response.message || "Failed to fetch projects");
          }
        }
      }

      setProjects(allProjects);

      if (allProjects.length === 0) {
        toast.error("No projects found. Please create a project first.");
      }
    } catch (error) {
      console.error("Error fetching projects:", errorSummary(error));

      // Fallback: Extract unique projects from invoices as backup
      const uniqueProjects = Array.from(
        new Map(
          invoiceList
            .filter(
              (invoice) =>
                invoice.projectId &&
                typeof invoice.projectId === "object" &&
                invoice.projectId._id
            )
            .map((invoice) => [
              invoice.projectId._id,
              {
                _id: invoice.projectId._id,
                title:
                  invoice.projectId.title || `Project ${invoice.projectId._id}`,
              },
            ])
        ).values()
      );

      setProjects(uniqueProjects);

      if (uniqueProjects.length === 0) {
        toast.error(
          "Could not load projects. Please create a project first or check your connection."
        );
      }
    } finally {
      setProjectsLoading(false);
    }
  };

  // Fetch invoices function - separated for reusability
  const fetchInvoices = async (
    page: number = currentPage,
    pageSize: number = 10
  ) => {
    try {
      setLoading(true);
      setError(null);

      const res = await getInvoices(page, pageSize);

      if (res.success && res.data) {
        let invoices: Invoice[] = [];
        let total = 0;

        if (Array.isArray(res.data)) {
          invoices = res.data;
          // ❌ Don't use length here unless API gives no meta
          total = res.meta?.totalitems || res.data.length;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          invoices = res.data.data;
          // ✅ Correct way
          total = res.meta?.totalitems || invoices.length;
        }

        setInvoiceList(invoices);
        setTotalInvoices(total);
      } else {
        setError(res.message || "Failed to fetch invoices");
        setInvoiceList([]);
        setTotalInvoices(0);
      }
    } catch (error) {
      setError("Network error occurred while fetching invoices");
      setInvoiceList([]);
      setTotalInvoices(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices(currentPage, pageSize);

    // Projects for the invoice form (only on initial load). (A former call to a non-existent
    // /api/clients route was removed: it always failed and its result was never used.)
    if (currentPage === 1) {
      fetchProjects();
    }
  }, [currentPage, pageSize]);

  const deleteRow = (row: Invoice) => {
    setDeleteInvoiceModalVisible({ visible: true, invoice: row });
  };

  // PDF made by the server from the stored invoice.
  const handleDownload = async (row: Invoice) => {
    const id = toast.loading("Preparing the invoice PDF…");
    const r = await downloadInvoicePdf("admin", row);
    if (r.ok) toast.success(`Downloaded ${r.fileName}`, { id });
    else toast.error(r.message, { id });
  };

  const dropdownMenu = (row: Invoice) => ({
    items: [
      ...(compact
        ? [{
            key: "view",
            label: (
              <div onClick={() => openModal("view", row)}>
                <EyeOutlined /> Preview
              </div>
            ),
          }]
        : []),
      {
        key: "edit",
        label: (
          <div onClick={() => openModal("edit", row)}>
            <EditOutlined /> Edit
          </div>
        ),
      },
      // A paid invoice is part of the financial record: it can't be deleted (the server refuses too).
      row.status === "paid"
        ? {
            key: "delete",
            disabled: true,
            label: (
              <span title="Paid invoices can't be deleted: they are part of the financial record.">
                <DeleteOutlined /> Delete (paid invoices can&apos;t be deleted)
              </span>
            ),
          }
        : {
            key: "delete",
            label: (
              <div onClick={() => deleteRow(row)}>
                <DeleteOutlined /> Delete
              </div>
            ),
          },
      {
        key: "download",
        label: (
          <div onClick={() => handleDownload(row)}>
            <DownloadOutlined /> Download PDF
          </div>
        ),
      },
    ],
  });

  const handleDeleteInvoice = async () => {
    try {
      const invoiceId = deleteInvoiceModalVisible.invoice?._id;

      if (!invoiceId) {
        toast.error("Invalid invoice ID");
        return;
      }

      setIsDeletingInvoice(true);
      const res = await deleteInvoice(invoiceId);

      if (res.success) {
        // Instead of filtering, refetch the current page to maintain pagination
        await fetchInvoices(currentPage, pageSize);
        toast.success("Invoice deleted successfully!");
        setDeleteInvoiceModalVisible({ visible: false, invoice: null });
      } else {
        toast.error(res.message || "Failed to delete invoice");
      }
    } catch (error) {
      console.error("Error deleting invoice:", errorSummary(error));
      toast.error("Failed to delete invoice");
    } finally {
      setIsDeletingInvoice(false);
      setDeleteInvoiceModalVisible({ visible: false, invoice: null });
    }
  };

  const openModal = (mode: ModalMode, invoice?: Invoice) => {
    setModalMode(mode);
    setSelectedInvoice(invoice || null);
    setIsModalVisible(true);

    // The form only exists in add/edit mode — filling it for a preview warned that it wasn't mounted.
    if (mode === "view") return;
    if (invoice) {
      // Handle different projectId structures
      const projectId =
        typeof invoice.projectId === "object"
          ? invoice.projectId._id
          : invoice.projectId;

      form.setFieldsValue({
        projectId: projectId,
        amount: invoice.amount ?? 0,
        status: invoice.status,
        // calendar days (UTC), shown as the same day in every time zone
        issueDate: toPickerDay(invoice.issueDate),
        dueDate: toPickerDay(invoice.dueDate),
        description: invoice.description,
        currency: invoice.currency,
      });
    } else {
      form.resetFields();
      createRequestId.current = globalThis.crypto?.randomUUID?.();
      // Set default values for new invoice
      form.setFieldsValue({
        currency: "USD",
        status: "unpaid",
        issueDate: dayjs(),
        dueDate: dayjs().add(30, "days"), // Default due date 30 days from today
      });
    }

    // If projects haven't been loaded yet and we're opening the modal, try to fetch them
    if (projects.length === 0 && !projectsLoading) {
      fetchProjects();
    }
  };

  const closeModal = () => {
    setIsModalVisible(false);
    form.resetFields();
    setSelectedInvoice(null);
    // Reset loading states when closing modal
    setIsCreatingInvoice(false);
    setIsUpdatingInvoice(false);
  };

  // Editing a paid invoice: its amount and currency are locked (the backend enforces this too).
  const paidLocked = modalMode === "edit" && selectedInvoice?.status === "paid";

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      if (modalMode === "add") {
        setIsCreatingInvoice(true);

        const invoiceData = {
          projectId: values.projectId,
          amount: Number(values.amount),
          status: values.status as Invoice["status"],
          issueDate: fromPickerDay(values.issueDate) as string,
          dueDate: fromPickerDay(values.dueDate) as string,
          description: values.description,
          currency: values.currency,
          ...(createRequestId.current ? { requestId: createRequestId.current } : {}),
        };

        const res = await createInvoice(invoiceData);

        if (res.success) {
          const isNew = res.statusCode === 201; // 200 = this form's invoice already existed
          const number = res.data?.invoiceNumber ? ` ${res.data.invoiceNumber}` : "";
          message.success(isNew ? `Invoice${number} created successfully!` : `Invoice${number} was already created`);

          // Send the chat notification once, only for a newly created invoice
          if (isNew) {
            try {
              await sendInvoiceMessage(values.projectId, {
                _id: res.data?._id as string,
              });

              toast.success("Invoice notification sent!");
            } catch (msgError) {
              console.error("Failed to send invoice message:", errorSummary(msgError));
              toast.error("Invoice created but notification failed to send");
            }
          }

          // Close modal and refresh data
          closeModal();

          // After creating, go to first page to see the new invoice
          setCurrentPage(1);
          await fetchInvoices(1, pageSize);
        } else {
          toast.error(res.message || "Failed to create invoice");
        }
      } else if (modalMode === "edit" && selectedInvoice) {
        // Only the fields that changed (a paid invoice's amount/currency never): a description-only
        // edit can't move the dates, and the project is never sent (it can't change).
        const payload = invoiceEditPayload(selectedInvoice, {
          amount: values.amount,
          currency: values.currency,
          status: values.status,
          issueDate: fromPickerDay(values.issueDate),
          dueDate: fromPickerDay(values.dueDate),
          description: values.description,
        });
        if (Object.keys(payload).length === 0) {
          message.info("No changes to save.");
          closeModal();
          return;
        }
        setIsUpdatingInvoice(true);

        const res = await editInvoice(selectedInvoice._id, payload);

        if (res.success) {
          // Show success message
          message.success("Invoice updated successfully!");

          // Close modal and refresh data
          closeModal();

          // Refetch current page to get updated data
          await fetchInvoices(currentPage, pageSize);
        } else {
          toast.error(res.message || "Failed to update invoice");
        }
      }
    } catch (error: any) {
      if (!error.errorFields) console.error("Saving the invoice failed:", errorSummary(error)); // field errors are shown on the form
      if (error.errorFields) {
        error.errorFields.forEach((field: any) => toast.error(field.errors[0]));
      } else {
        toast.error("Please check your inputs and try again");
      }
    } finally {
      setIsCreatingInvoice(false);
      setIsUpdatingInvoice(false);
    }
  };

  // Handle pagination change
  const handleTableChange = (page: number, size: number) => {
    setCurrentPage(page);
    if (size !== pageSize) {
      setPageSize(size);
    }
  };

  // Refresh current page
  const handleRefresh = () => {
    fetchInvoices(currentPage, pageSize);
    fetchProjects(); // Also refresh projects
  };

  // Updated columns to handle different data structures
  const columns: ColumnsType<Invoice> = [
    {
      title: "Invoice #",
      dataIndex: "invoiceNumber",
      width: compact ? 96 : 120,
      render: (invoiceNumber: string | undefined, record: Invoice) => (
        <>
          <span className={`whitespace-nowrap ${compact ? "text-sm" : ""}`}>{invoiceNumber || "—"}</span>
          {compact && (
            <span className="block max-w-[96px] truncate text-xs text-gray-500">
              {typeof record.projectId === "object" ? record.projectId?.title : ""}
            </span>
          )}
        </>
      ),
    },
    {
      // Internal database id: useful on a wide screen, but on phones and tablets it took most of
      // the width, so it's only shown from the lg breakpoint (the Invoice # identifies the row).
      title: "Invoice ID",
      dataIndex: "_id",
      width: 100,
      ellipsis: true,
      responsive: ["lg"],
    },
    {
      title: "Project",
      dataIndex: ["projectId"],
      responsive: ["sm"], // on phones the project is shown under the invoice number
      render: (projectId: any) => {
        // Handle both object and string projectId
        // Long titles wrap within a bounded width instead of widening the table.
        const text = typeof projectId === "object" && projectId?.title ? projectId.title : typeof projectId === "string" ? projectId : "N/A";
        return <span className="block min-w-[96px] max-w-[180px] lg:max-w-[240px] break-words">{text}</span>;
      },
    },
    {
      title: "Amount",
      dataIndex: "amount",
      render: (amount: number, record: Invoice) => (
        <span className={`whitespace-nowrap ${compact ? "text-sm" : ""}`}>{formatMoney(amount, record.currency)}</span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status: string, row: Invoice) => {
        const baseClass =
          "capitalize min-w-[84px] sm:min-w-[110px] text-center rounded-full px-2 sm:px-4 py-1.5 text-sm font-medium flex items-center justify-center border shadow-sm";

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
      title: "Issue Date",
      dataIndex: "issueDate",
      responsive: ["lg"], // still in the invoice preview; the due date stays visible on smaller screens
      render: (date: string) => formatDay(date, "YYYY-MM-DD"),
    },
    {
      title: "Due Date",
      dataIndex: "dueDate",
      render: (date: string) => <span className="whitespace-nowrap">{formatDay(date, "YYYY-MM-DD")}</span>,
    },
    {
      title: "Action",
      width: compact ? 56 : 104,
      fixed: "right", // stays reachable while the rest of the table scrolls sideways
      render: (_, record) => compact ? (
        // Preview is in the menu on phones
        <Dropdown menu={dropdownMenu(record)} trigger={["click"]}>
          <Button icon={<EllipsisOutlined />} aria-label="Invoice actions" />
        </Dropdown>
      ) : (
        <Space>
          <Tooltip title="Preview">
            <Button
              icon={<EyeOutlined />}
              onClick={() => openModal("view", record)}
              aria-label={`Preview ${record.invoiceNumber || "invoice"}`}
            />
          </Tooltip>
          <Dropdown menu={dropdownMenu(record)} trigger={["click"]}>
            <Button icon={<EllipsisOutlined />} aria-label={`Actions for ${record.invoiceNumber || "invoice"}`} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  // Show loading state
  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
        <p style={{ marginTop: "16px" }}>Loading invoices...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <Alert
        message="Error Loading Invoices"
        description={error}
        type="error"
        showIcon
        style={{ marginBottom: "16px" }}
        action={
          <Button size="small" onClick={() => window.location.reload()}>
            Retry
          </Button>
        }
      />
    );
  }

  // Determine if form is currently processing
  const isProcessing = isCreatingInvoice || isUpdatingInvoice;

  return (
    <>
      <Space
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Space wrap>
          <p className="text-xl font-semibold">Invoices</p>
        </Space>
        <Space>
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => openModal("add")}
            disabled={isProcessing} // Disable while processing
          >
            Add Invoice
          </Button>
        </Space>
      </Space>

      {invoiceList.length === 0 ? (
        <Alert
          message="No Invoices Found"
          description="No invoices are available. Click 'Add Invoice' to create your first invoice."
          type="info"
          showIcon
          style={{ marginBottom: "16px" }}
        />
      ) : null}

      <motion.div
        initial={{ opacity: 0, y: 50 }}   // start below with 0 opacity
        animate={{ opacity: 1, y: 0 }}    // animate to normal position
        transition={{ duration: 0.6, ease: "easeOut" }} // smooth transition
      >
        <Table<Invoice>
          columns={columns}
          dataSource={invoiceList}
          scroll={{ x: "max-content" }}
          size={compact ? "small" : screens.lg === false ? "middle" : "large"} // tighter cells on phones and tablets
          rowKey="_id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: totalInvoices,
            showQuickJumper: true,
            showSizeChanger: false,
            onChange: (page) => setCurrentPage(page),
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} invoices`,
          }}
        />
      </motion.div>

      {/* Delete Invoice Modal */}
      <Modal
        title={<div className="font-bold text-2xl">Delete Invoice</div>}
        open={deleteInvoiceModalVisible.visible}
        onCancel={() =>
          !isDeletingInvoice && setDeleteInvoiceModalVisible({ visible: false, invoice: null })
        }
        footer={null}
        style={{ maxWidth: "90vw" }}
        closable={!isDeletingInvoice} // Disable closing while deleting
      >
        <p>Are you sure you want to delete this invoice?</p>
        <div className="flex justify-end space-x-2 mt-4">
          <Button
            onClick={() =>
              setDeleteInvoiceModalVisible({ visible: false, invoice: null })
            }
            disabled={isDeletingInvoice}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleDeleteInvoice}
            loading={isDeletingInvoice}
            icon={isDeletingInvoice ? <LoadingOutlined /> : <DeleteOutlined />}
          >
            {isDeletingInvoice ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </Modal>

      {/* Add/Edit/View Invoice Modal */}
      <Modal
        title={
          <div className="font-bold text-2xl flex items-center gap-2">
            {isProcessing && <LoadingOutlined className="text-blue-500" />}
            {modalMode === "add"
              ? "Add Invoice"
              : modalMode === "edit"
                ? "Edit Invoice"
                : "Invoice Details"}
          </div>
        }
        open={isModalVisible}
        onCancel={() => !isProcessing && closeModal()} // Prevent closing while processing
        onOk={handleSave}
        okButtonProps={{
          disabled: modalMode === "view",
          loading: isProcessing,
        }}
        cancelButtonProps={{
          disabled: isProcessing, // Disable cancel while processing
        }}
        okText={
          modalMode === "add"
            ? (isCreatingInvoice ? "Creating..." : "Create")
            : modalMode === "edit"
              ? (isUpdatingInvoice ? "Updating..." : "Update")
              : ""
        }
        width={700}
        centered
        closable={!isProcessing} // Disable X button while processing
        footer={
          modalMode === "view"
            ? null // 🚀 Hides the footer completely
            : undefined // keep default footer for add/edit
        }
      >
        {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50 rounded-lg">
            <div className="flex flex-col items-center gap-3">
              <Spin size="large" />
              <p className="text-gray-600 font-medium">
                {isCreatingInvoice ? "Creating invoice..." : "Updating invoice..."}
              </p>
            </div>
          </div>
        )}

        {/* VIEW MODE */}
        {modalMode === "view" && selectedInvoice ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-xl">
                  {selectedInvoice.projectId?.title || "Untitled Project"}
                </h3>
                <p className="font-semibold">
                  Invoice #: {selectedInvoice.invoiceNumber || "—"}
                </p>
                <p className="text-gray-500">
                  Invoice ID: {selectedInvoice._id}
                </p>
              </div>
              <Badge
                color={
                  selectedInvoice.status === "paid"
                    ? "green"
                    : selectedInvoice.status === "unpaid"
                      ? "orange"
                      : "red"
                }
                text={
                  selectedInvoice.status.charAt(0).toUpperCase() +
                  selectedInvoice.status.slice(1)
                }
                className={`capitalize min-w-[110px] text-center rounded-full px-4 py-1.5 text-sm font-medium flex items-center justify-center border shadow-sm
    ${selectedInvoice.status === "paid"
                    ? "border-green-300 bg-green-50 text-green-700"
                    : selectedInvoice.status === "unpaid"
                      ? "border-yellow-300 bg-yellow-50 text-yellow-700"
                      : "border-red-300 bg-red-50 text-red-700"
                  }
  `}
              />
              <PaymentStateTag invoice={selectedInvoice} />
            </div>

            {/* Phones: one stacked column (two columns squeezed values to one character per line). */}
            <Descriptions
              bordered
              column={compact ? 1 : 2}
              layout={compact ? "vertical" : "horizontal"}
              size={compact ? "small" : "default"}
              styles={{
                label: { fontWeight: "bold", ...(compact ? {} : { width: "140px" }) },
                content: { overflowWrap: "anywhere" },
              }}
            >
              <Descriptions.Item label="Amount">
                {formatMoney(selectedInvoice.amount, selectedInvoice.currency, { withCode: true })}
              </Descriptions.Item>
              <Descriptions.Item label="Currency">
                {selectedInvoice.currency}
              </Descriptions.Item>
              <Descriptions.Item label="Issue Date">
                {formatDay(selectedInvoice.issueDate, "YYYY-MM-DD")}
              </Descriptions.Item>
              <Descriptions.Item label="Due Date">
                {formatDay(selectedInvoice.dueDate, "YYYY-MM-DD")}
              </Descriptions.Item>
              <Descriptions.Item label="Description" span={compact ? 1 : 2}>
                {selectedInvoice.description || "-"}
              </Descriptions.Item>
            </Descriptions>
          </div>
        ) : (
          // ADD / EDIT MODE
          <Form
            form={form}
            layout="vertical"
            disabled={modalMode === "view" || isProcessing} // Disable form while processing
            initialValues={{
              currency: "USD",
              status: "unpaid",
            }}
          >
            <Form.Item
              name="projectId"
              label="Project"
              rules={[{ required: true, message: "Please select a project" }]}
              extra={modalMode === "edit" ? "An invoice stays with the project (and client) it was issued for. To bill another project, create a new invoice." : undefined}
            >
              <Select
                disabled={modalMode === "edit"} // never changed by an edit (the server ignores it)
                placeholder="Select project"
                loading={projectsLoading}
                notFoundContent={
                  projectsLoading ? <Spin size="small" /> : "No projects found"
                }
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children as unknown as string)
                    ?.toLowerCase()
                    .includes(input.toLowerCase())
                }
              >
                {projects.map((project) => (
                  <Select.Option key={project._id} value={project._id}>
                    {project.title}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="amount"
              label="Amount"
              extra={paidLocked ? "Locked: this invoice is paid." : undefined}
              rules={[
                { required: true, message: "Please enter amount" },
                {
                  validator: (_, v) => {
                    if (v === undefined || v === null || paidLocked) return Promise.resolve(); // "required" covers empty
                    const problem = amountProblem(v);
                    return problem ? Promise.reject(new Error(problem)) : Promise.resolve();
                  },
                },
              ]}
            >
              {/* No min/max/precision on the input: those silently changed the typed amount on blur
                  (0.001 → 0.01, 10,000,000.5 → 9,999,999.99). Out-of-range amounts are reported instead. */}
              <InputNumber step={0.01} style={{ width: "100%" }} placeholder="Enter amount" disabled={paidLocked} />
            </Form.Item>

            <Form.Item
              name="currency"
              label="Currency"
              extra={paidLocked ? "Locked: this invoice is paid." : "Use the currency the client chose in their project brief."}
              rules={[
                {
                  validator: (_, v) =>
                    paidLocked || isSupportedCurrency(v) ? Promise.resolve() : Promise.reject(new Error("Choose one of the supported currencies.")),
                },
              ]}
            >
              <Select options={currencyOptions} disabled={paidLocked} placeholder="Select currency" />
            </Form.Item>

            <Form.Item
              name="issueDate"
              label="Issue Date"
              rules={[{ required: true, message: "Please select issue date" }]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item
              name="dueDate"
              label="Due Date"
              dependencies={["issueDate"]}
              rules={[
                { required: true, message: "Please select due date" },
                ({ getFieldValue }) => ({
                  validator: (_, v) => {
                    const problem = termProblem(fromPickerDay(getFieldValue("issueDate")), fromPickerDay(v));
                    return problem ? Promise.reject(new Error(problem)) : Promise.resolve();
                  },
                }),
              ]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item name="status" label="Status">
              <Select>
                {/* A paid invoice can't go back to unpaid (it would reopen the amount and allow a second payment). */}
                <Select.Option value="unpaid" disabled={paidLocked}>Unpaid</Select.Option>
                <Select.Option value="paid">Paid</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="description" label="Description">
              <Input.TextArea rows={4} placeholder="Enter description" maxLength={2000} showCount />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </>
  );
};

export default InvoiceList;