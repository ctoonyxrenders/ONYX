"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { App, Card, Form, Input, Button, Typography } from "antd";
import { resetPassword } from "@/app/api/backend/auth";
import { confirmPasswordRules, newPasswordRules, PASSWORD_HELP } from "@/lib/passwordPolicy";

const { Title, Text } = Typography;

const ResetPasswordPage = () => {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { message } = App.useApp();

    const onFinish = async (values: { password: string; confirmPassword: string }) => {
        setLoading(true);
        try {
            // resetPassword never throws; it shows the server's message (e.g. a password-policy
            // or expired-link error) itself. Only a successful reset leaves this page.
            const res = await resetPassword({ token: token as string, newPassword: values.password, confirmPassword: values.confirmPassword });
            if (res.success) router.push("/dashboard/login");
        } catch {
            message.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <Card className="w-full max-w-md shadow-xl rounded-2xl">
                <div className="text-center mb-6">
                    <Title level={3}>Reset Your Password</Title>
                    <Text type="secondary">
                        Please enter your new password below.
                    </Text>
                </div>

                <Form layout="vertical" onFinish={onFinish}>
                    <Form.Item
                        label="New Password"
                        name="password"
                        rules={newPasswordRules}
                        extra={PASSWORD_HELP}
                        hasFeedback
                    >
                        <Input.Password placeholder="Enter new password" autoComplete="new-password" />
                    </Form.Item>

                    <Form.Item
                        label="Confirm Password"
                        name="confirmPassword"
                        dependencies={["password"]}
                        hasFeedback
                        rules={confirmPasswordRules("password")}
                    >
                        <Input.Password placeholder="Confirm new password" autoComplete="new-password" />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                            disabled={!token}
                        >
                            Reset Password
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default ResetPasswordPage;
