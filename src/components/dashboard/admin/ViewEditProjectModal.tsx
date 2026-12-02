'use client';
import { errorSummary } from "@/lib/safeLog";
import { currencyOptions, formatMoney, isSupportedCurrency } from "@/lib/currency";
import { normaliseProjectStatus, projectStatusLabel, projectStatusOptions } from "@/lib/projectStatus";

import { getAllClientsForProjectsApi, getClientsApi } from "@/app/api/backend/admin";
import { CreateProject, ProjectApiResponse, UpdateProjectBody } from "@/types/api";
import { Modal, Form, Input, Select, InputNumber, Switch, Space, Typography, Divider } from "antd";
import { budgetProblem } from "@/lib/invoiceForm";
import { calendarDay, localDayDate } from "@/lib/calendarDate";
import { EditOutlined, EyeOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import ProjectFiles from "@/components/dashboard/shared/ProjectFiles";

const { Text, Title } = Typography;

const ViewEditProjectModal = ({
    visible,
    onCancel,
    onUpdate,
    project,
    isEditMode,
    setIsEditMode,
    loading = false
}: {
    visible: boolean;
    onCancel: () => void;
    onUpdate: (values: UpdateProjectBody) => void;
    project: ProjectApiResponse | null;
    isEditMode: boolean;
    setIsEditMode: (value: boolean) => void;
    loading?: boolean;
}) => {

    const [clientsList, setClientsList] = useState<{ id: string; name: string; email: string }[] | undefined>([]);


    useEffect(() => {
        const fetchClients = async () => {
            const res = await getAllClientsForProjectsApi();
            if (res.success) {
                setClientsList(res.data?.map(client => ({
                    id: client._id,
                    name: client.name,
                    email: client.email
                })));
            } else {
                console.error("Failed to fetch clients:", res.message);
            }
        }
        fetchClients();
    }, [])

    const [form] = Form.useForm();

    // Fill the form when the modal opens (or its project changes while open). Only while open: the
    // form isn't mounted before the modal's first opening, and the project list also sets `project`
    // for its Delete dialog — filling an unmounted form made antd warn ("useForm … not connected").
    useEffect(() => {
        if (project && visible) {
            const formattedStartDate = calendarDay(project.startDate) ?? '';
            const formattedEndDate = calendarDay(project.endDate) ?? '';

            form.setFieldsValue({
                title: project.title,
                description: project.description,
                // Stored value in any casing ("Ongoing" → "ongoing") so the matching option is preselected.
                status: normaliseProjectStatus(project.status),
                startDate: formattedStartDate,
                endDate: formattedEndDate,
                budget: project.budget,
                // Preselect the project's own currency (shown as-is even if it is a legacy code;
                // saving then requires choosing one of the supported currencies).
                currency: typeof project.currency === "string" ? project.currency.toUpperCase() : undefined
            });
        }
    }, [project, visible, form]);

    // Function to format date to ISO string
    const formatDateToISO = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toISOString();
    };

    const handleOk = () => {
        if (!isEditMode) {
            onCancel();
            return;
        }
        // The client is fixed when the project is created; edits never send it.
        form.validateFields()
            .then(values => {
                // Format the dates to ISO string format
                const formattedValues = {
                    ...values,
                    startDate: formatDateToISO(values.startDate),
                    endDate: values.endDate ? formatDateToISO(values.endDate) : null,
                };
                onUpdate(formattedValues);
            })
            .catch(info => {
                if (!info?.errorFields) console.error("Project form failed:", errorSummary(info)); // field errors are shown on the form
            });
    };

    const handleCancel = () => {
        setIsEditMode(false);
        form.resetFields();
        onCancel();
    };

    const toggleMode = (checked: boolean) => {
        setIsEditMode(checked);
    };

    if (!project) return null;

    return (
        <Modal
            title={
                <div className="flex items-center justify-between w-full pr-8">
                    <Title level={4} style={{ margin: 0 }}>
                        {isEditMode ? 'Edit Project' : 'View Project'}
                    </Title>
                    <div className="flex items-center space-x-2 space-y-1">

                        <Switch
                            checked={isEditMode}
                            onChange={toggleMode}
                            checkedChildren="Edit"
                            unCheckedChildren="View"
                            size="default"
                        />

                    </div>
                </div>
            }
            open={visible}
            onCancel={handleCancel}
            onOk={handleOk}
            okText={isEditMode ? "Update" : "Close"}
            cancelText="Cancel"
            confirmLoading={loading}
            width={700}
            style={{ top: 20 }}
        >
            <Divider />

            <Form form={form} layout="vertical" disabled={!isEditMode}>
                <Form.Item
                    label="Client"
                    extra={isEditMode ? "A project's client can't be changed." : undefined}
                >

                    <div className="p-2 bg-gray-50 rounded border">
                        <Text strong>
                            {project.clientId?.name} ({project.clientId?.email})
                        </Text>
                    </div>

                </Form.Item>

                <Form.Item
                    name="title"
                    label="Project Title"
                    rules={[{ required: true, message: "Please enter project title" }]}
                >
                    {!isEditMode ? (
                        <div className="p-2 bg-gray-50 rounded border">
                            <Text>{project.title}</Text>
                        </div>
                    ) : (
                        <Input placeholder="Enter project title" />
                    )}
                </Form.Item>

                <Form.Item
                    name="description"
                    label="Description"
                    rules={[{ required: true, message: "Please enter project description" }]}
                >
                    {!isEditMode ? (
                        <div className="p-2 bg-gray-50 rounded border min-h-[100px]">
                            <Text>{project.description}</Text>
                        </div>
                    ) : (
                        <Input.TextArea rows={4} placeholder="Enter project description" />
                    )}
                </Form.Item>

                <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true, message: "Please select status" }]}
                >
                    {!isEditMode ? (
                        <div className="p-2 bg-gray-50 rounded border">
                            <Text>{projectStatusLabel(project.status)}</Text>
                        </div>
                    ) : (
                        <Select placeholder="Select status" options={projectStatusOptions} />
                    )}
                </Form.Item>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="startDate"
                        label="Start Date"
                        rules={[{ required: true, message: "Please select start date" }]}
                    >
                        {!isEditMode ? (
                            <div className="p-2 bg-gray-50 rounded border">
                                <Text>{localDayDate(project.startDate)?.toLocaleDateString() ?? "N/A"}</Text>
                            </div>
                        ) : (
                            <Input type="date" />
                        )}
                    </Form.Item>

                    <Form.Item
                        name="endDate"
                        label="End Date"
                        rules={[
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || !getFieldValue('startDate')) {
                                        return Promise.resolve();
                                    }
                                    if (new Date(value) <= new Date(getFieldValue('startDate'))) {
                                        return Promise.reject(new Error('End date must be after start date'));
                                    }
                                    return Promise.resolve();
                                },
                            }),
                        ]}
                    >
                        {!isEditMode ? (
                            <div className="p-2 bg-gray-50 rounded border">
                                <Text>{localDayDate(project.endDate)?.toLocaleDateString() ?? "N/A"}</Text>
                            </div>
                        ) : (
                            <Input type="date" />
                        )}
                    </Form.Item>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="budget"
                        label="Budget"
                        // no min on the input: a negative entry is reported, never silently turned into 0
                        rules={[{ required: true, message: "Please enter budget" }, { validator: (_, v) => { const problem = budgetProblem(v); return problem ? Promise.reject(new Error(problem)) : Promise.resolve(); } }]}
                    >
                        {!isEditMode ? (
                            <div className="p-2 bg-gray-50 rounded border">
                                <Text strong>{formatMoney(project.budget, project.currency, { withCode: true })}</Text>
                            </div>
                        ) : (
                            <InputNumber placeholder="Enter budget" className="w-full" />
                        )}
                    </Form.Item>

                    <Form.Item
                        name="currency"
                        label="Currency"
                        rules={
                            isEditMode
                                ? [
                                      {
                                          validator: (_, v) =>
                                              isSupportedCurrency(v) ? Promise.resolve() : Promise.reject(new Error("Choose one of the supported currencies.")),
                                      },
                                  ]
                                : []
                        }
                    >
                        {!isEditMode ? (
                            <div className="p-2 bg-gray-50 rounded border">
                                <Text>{project.currency || "—"}</Text>
                            </div>
                        ) : (
                            <Select options={currencyOptions} placeholder="Select currency" />
                        )}
                    </Form.Item>
                </div>

                {/* Additional Project Info in View Mode */}
                {!isEditMode && (
                    <>
                        <Divider />
                        <div className="bg-gray-50 p-4 rounded">
                            <Title level={5}>Project Information</Title>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <Text type="secondary">Created:</Text>
                                    <br />
                                    <Text>{new Date(project.createdAt).toLocaleDateString()}</Text>
                                </div>
                                <div>
                                    <Text type="secondary">Last Updated:</Text>
                                    <br />
                                    <Text>{new Date(project.updatedAt).toLocaleDateString()}</Text>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </Form>
            {/* Large project files (upload / download / status), outside the edit form */}
            <ProjectFiles projectId={project._id} />
        </Modal>
    );
};

export default ViewEditProjectModal;