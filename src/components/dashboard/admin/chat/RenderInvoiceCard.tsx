'use client';
import { errorSummary } from "@/lib/safeLog";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/calendarDate"; // calendar days: the same day in every time zone

import { RootState } from "@/app/store/store";
import { InvoiceContentMessage, Invoice } from "@/types/api";
import {
    CalendarOutlined,
    DollarCircleOutlined,
    FileTextOutlined,
    InfoCircleOutlined,
} from "@ant-design/icons";
import { Tag, Modal, Typography, Divider, Spin, Alert } from "antd";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getInvoiceWithId } from "@/app/api/backend/chat";
import { PaymentStateTag } from "@/components/dashboard/shared/PaymentStateTag";
import { MessageSafetyWarning } from "@/components/dashboard/shared/ChatSafety";
import { CARD_STATUS, invoiceCardSummary, type InvoiceCardSummary } from "@/lib/invoiceCard";

const { Text, Title } = Typography;

// One lookup per invoice per page: several cards for the same invoice share it.
const summaries = new Map<string, Promise<InvoiceCardSummary>>();
async function fetchSummary(id: string, number: string | null) {
    const res = await getInvoiceWithId(id);
    // Expected replies (404 deleted/unknown, 403) are shown on the card, not logged as errors.
    if (!res.success && !(res.statusCode >= 400 && res.statusCode < 500)) console.error("Failed to fetch invoice:", res.message);
    return { res, summary: invoiceCardSummary(res, number) };
}
function loadSummary(id: string, number: string | null) {
    let p = summaries.get(id);
    if (!p) {
        p = fetchSummary(id, number).then((r) => r.summary);
        summaries.set(id, p);
    }
    return p;
}

const RenderInvoiceCard = (invoice: InvoiceContentMessage) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [invoiceDetails, setInvoiceDetails] = useState<Invoice | null>(null);
    const fallbackNumber = invoice.invoiceNumber || null;
    const [summary, setSummary] = useState<InvoiceCardSummary>({ kind: "loading", number: fallbackNumber });

    // Number, amount, currency and current status on the collapsed card.
    useEffect(() => {
        let live = true;
        loadSummary(invoice._id, fallbackNumber).then((s) => live && setSummary(s));
        return () => {
            live = false;
        };
    }, [invoice._id, fallbackNumber]);

    const handleOpenModal = async () => {
        setIsModalOpen(true);
        setLoading(true);
        try {
            // Always fresh when opened; the card's summary follows (e.g. paid since the card was sent).
            const { res, summary: fresh } = await fetchSummary(invoice._id, fallbackNumber);
            summaries.set(invoice._id, Promise.resolve(fresh));
            setSummary(fresh);
            setInvoiceDetails(res.success && res.data ? res.data : null);
        } catch (err) {
            console.error("Error fetching invoice:", errorSummary(err));
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setInvoiceDetails(null);
    };

    const status = summary.kind === "ready" ? CARD_STATUS[summary.status] : null;
    return (
        <>
            <div
                role="group"
                aria-label={`Invoice ${summary.number || ""}`.trim()}
                data-invoice-card={invoice._id}
                className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                style={{ maxWidth: 420 }}
            >
                {/* Header: number + current status */}
                <div className="flex items-center gap-2 mb-1">
                    <FileTextOutlined style={{ color: "#1890ff" }} />
                    <h3 className="m-0 flex-1 min-w-0 truncate text-base font-semibold" style={{ color: "#1890ff" }}>
                        Invoice{summary.number ? ` ${summary.number}` : ""}
                    </h3>
                    {status && (
                        <Tag color={status.color} className="m-0">
                            {status.label}
                        </Tag>
                    )}
                    {summary.kind === "ready" && summary.projectDeleted && <Tag className="m-0">Project deleted</Tag>}
                    {summary.kind === "ready" && <PaymentStateTag state={summary.paymentState} />}
                </div>
                {invoice.projectName && <p className="m-0 mb-2 truncate text-xs text-gray-500">{invoice.projectName}</p>}

                {/* Amount + currency */}
                {summary.kind === "loading" ? (
                    <div className="mb-2">
                        <Spin size="small" />
                    </div>
                ) : summary.kind === "ready" ? (
                    <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
                        <span className="whitespace-nowrap text-lg font-semibold text-gray-900">{summary.amount}</span>
                        <span className="text-xs font-medium text-gray-500">{summary.currency}</span>
                    </div>
                ) : (
                    <p className="m-0 mb-2 text-sm text-gray-500">
                        {summary.kind === "gone" ? "This invoice is no longer available." : "Invoice details are not available."}
                    </p>
                )}

                {/* Button to open modal */}
                {summary.kind !== "gone" && (
                    <p
                        className="m-0 text-blue-600 hover:underline flex items-center cursor-pointer"
                        onClick={handleOpenModal}
                    >
                        <InfoCircleOutlined style={{ marginRight: 6 }} /> View Invoice
                    </p>
                )}
            </div>

            <Modal
                title={
                    <div className="flex items-center">
                        <FileTextOutlined style={{ color: "#1890ff", marginRight: 8 }} />
                        <span>Invoice Details</span>
                    </div>
                }
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
                width={600}
            >
                <Divider />

                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <Spin size="large" />
                    </div>
                ) : invoiceDetails ? (
                    invoiceDetails.isDeleted ? (
                        <Alert
                            message="This invoice has been deleted"
                            type="error"
                            showIcon
                        />
                    ) : (
                        <div className="space-y-4">
                            {/* P2: the server's client-only warning on Studio-written text (if any) */}
                            <MessageSafetyWarning warning={invoiceDetails.safetyWarning} />
                            {/* Permanent invoice number */}
                            <div>
                                <Text strong>Invoice #: </Text>
                                <Text>{invoiceDetails.invoiceNumber || "—"}</Text>
                            </div>

                            {/* Status */}
                            <div>
                                <Text strong>Status: </Text>
                                <Tag
                                    color={
                                        invoiceDetails.status === "paid"
                                            ? "green"
                                            : invoiceDetails.status === "unpaid"
                                                ? "red"
                                                : "orange"
                                    }
                                >
                                    {invoiceDetails.status?.toUpperCase()}
                                </Tag>
                            </div>

                            {/* Description */}
                            <div>
                                <Title level={5}>Description</Title>
                                <Text>{invoiceDetails.description}</Text>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center space-x-2">
                                    <CalendarOutlined />
                                    <Text strong>Issued:</Text>
                                    <Text>
                                        {formatDay(invoiceDetails.issueDate)}
                                    </Text>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <CalendarOutlined />
                                    <Text strong>Due:</Text>
                                    <Text>
                                        {formatDay(invoiceDetails.dueDate)}
                                    </Text>
                                </div>
                            </div>

                            {/* Amount */}
                            <div className="flex items-center space-x-2">
                                <DollarCircleOutlined style={{ color: "#52c41a" }} />
                                <Text strong>Amount:</Text>
                                <Text>
                                    {formatMoney(invoiceDetails.amount, invoiceDetails.currency, { withCode: true })}
                                </Text>
                            </div>

                            {/* Project Info */}
                            {invoiceDetails.projectId && (
                                <div className="bg-gray-50 p-3 rounded border">
                                    <Title level={5}>Project Information</Title>
                                    <Text strong>{invoiceDetails.projectId.title}</Text>
                                    <br />
                                    <Text>{invoiceDetails.projectId.description}</Text>
                                </div>
                            )}

                            {/* Metadata */}
                            <Divider />
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <Text type="secondary">Created:</Text>
                                    <br />
                                    <Text>
                                        {dayjs(invoiceDetails.createdAt).format("MMM D, YYYY")}
                                    </Text>
                                </div>
                                <div>
                                    <Text type="secondary">Last Updated:</Text>
                                    <br />
                                    <Text>
                                        {dayjs(invoiceDetails.updatedAt).format("MMM D, YYYY")}
                                    </Text>
                                </div>
                            </div>
                        </div>
                    )
                ) : (
                    <Text type="secondary">
                        {summary.kind === "gone" ? "This invoice is no longer available." : "No invoice details found."}
                    </Text>
                )}
            </Modal>
        </>
    );
};

export default RenderInvoiceCard;
