'use client';
import { errorSummary } from "@/lib/safeLog";
import { currencyOptions, isSupportedCurrency } from "@/lib/currency";
import { projectStatusOptions } from "@/lib/projectStatus";

import { getAllClientsForProjectsApi } from "@/app/api/backend/admin";
import { CreateProjectBody } from "@/types/api";
import { Modal, Form, Input, Select, InputNumber } from "antd";
import { budgetProblem } from "@/lib/invoiceForm";
import { useEffect, useState } from "react";

const { Option } = Select;

const CreateProjectModal = ({
    visible,
    onCancel,
    onCreate,
    loading = false
}: {
    visible: boolean;
    onCancel: () => void;
    onCreate: (values: CreateProjectBody) => void;
    loading?: boolean;
}) => {
    const [clientsList, setClientsList] = useState<
        { id: string; name: string; email: string }[] | undefined
    >([]);

    useEffect(() => {
        const fetchClients = async () => {
            const res = await getAllClientsForProjectsApi();
            if (res.success) {
                setClientsList(
                    res.data?.map((client) => ({
                        id: client._id,
                        name: client.name,
                        email: client.email,
                    }))
                );
            } else {
                console.error("Failed to fetch clients:", res.message);
            }
        };
        fetchClients();
    }, []);

    const [form] = Form.useForm();

    // Function to format date to ISO string
    const formatDateToISO = (dateString?: string): string | null => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return date.toISOString();
    };

    const handleOk = () => {
        form.validateFields()
            .then((values) => {
                const formattedValues: CreateProjectBody = {
                    ...values,
                    startDate: formatDateToISO(values.startDate)!, // ✅ always required
                    endDate: values.endDate ? formatDateToISO(values.endDate) : null, // ✅ optional
                    currency: values.currency, // one of the 9 Project Brief currencies
                };

                onCreate(formattedValues);
                form.resetFields();
            })
            .catch((info) => {
                if (!info?.errorFields) console.error("Project form failed:", errorSummary(info)); // field errors are shown on the form
            });
    };

    return (
        <Modal
            title="Create New Project"
            open={visible}
            onCancel={() => {
                form.resetFields();
                onCancel();
            }}
            onOk={handleOk}
            confirmLoading={loading}
            okType="primary"
            okText="Create"
        >
            <Form form={form} layout="vertical">
                {/* Client */}
                <Form.Item
                    name="clientId"
                    label="Client"
                    rules={[{ required: true, message: "Please select a client" }]}
                >
                    <Select placeholder="Select client">
                        {clientsList?.map((client) => (
                            <Option key={client.id} value={client.id}>
                                {client?.name} ({client.email})
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                {/* Title */}
                <Form.Item
                    name="title"
                    label="Project Title"
                    rules={[{ required: true, message: "Please enter project title" }]}
                >
                    <Input placeholder="Enter project title" />
                </Form.Item>

                {/* Description */}
                <Form.Item
                    name="description"
                    label="Description"
                    rules={[{ required: true, message: "Please enter project description" }]}
                >
                    <Input.TextArea rows={4} placeholder="Enter project description" />
                </Form.Item>

                {/* Status */}
                <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true, message: "Please select status" }]}
                    initialValue="pending"
                >
                    <Select placeholder="Select status" options={projectStatusOptions} />
                </Form.Item>

                {/* Start Date */}
                <Form.Item
                    name="startDate"
                    label="Start Date"
                    rules={[{ required: true, message: "Please select start date" }]}
                >
                    <Input type="date" />
                </Form.Item>

                {/* End Date (optional) */}
                <Form.Item
                    name="endDate"
                    label="End Date"
                    rules={[
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                const start = getFieldValue("startDate");
                                if (!value) {
                                    return Promise.resolve(); // ✅ allow empty endDate
                                }
                                if (start && new Date(value) <= new Date(start)) {
                                    return Promise.reject(
                                        new Error("End date must be after start date")
                                    );
                                }
                                return Promise.resolve();
                            },
                        }),
                    ]}
                >
                    <Input type="date" />
                </Form.Item>

                {/* Budget */}
                <Form.Item
                    name="budget"
                    label="Budget"
                    // no min on the input: a negative entry is reported, never silently turned into 0
                        rules={[{ required: true, message: "Please enter budget" }, { validator: (_, v) => { const problem = budgetProblem(v); return problem ? Promise.reject(new Error(problem)) : Promise.resolve(); } }]}
                >
                    <InputNumber placeholder="Enter budget" className="w-full" />
                </Form.Item>

                {/* Currency of the budget: the same 9 currencies as the Project Brief form */}
                <Form.Item
                    name="currency"
                    label="Currency"
                    initialValue="USD"
                    extra="Use the currency the client chose in their project brief."
                    rules={[
                        {
                            validator: (_, v) =>
                                isSupportedCurrency(v) ? Promise.resolve() : Promise.reject(new Error("Choose one of the supported currencies.")),
                        },
                    ]}
                >
                    <Select options={currencyOptions} placeholder="Select currency" />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default CreateProjectModal;
