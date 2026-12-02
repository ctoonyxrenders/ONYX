"use client";
import { emailRules } from "@/lib/emailRules";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { App, Button, Form, Input, Alert, Typography, Spin } from "antd";
import { MailOutlined, LockOutlined, SafetyOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { loginThunk } from "@/app/store/slices/authSlice";
import type { AppDispatch, RootState } from "@/app/store/store";
import { forgetPassword } from "@/app/api/backend/auth";
import { homeFor, safeClientNext } from "@/lib/dashboardRoutes";

const { Text, Title } = Typography;

// `next`: where a client goes after signing in (e.g. "Let's Talk" → their messages); only safe
// client dashboard paths are honoured, and only for a client account.
export const LoginForm = ({ role, next }: { role: "admin" | "client"; next?: string | null }) => {
  const { message } = App.useApp(); // themed messages (static message.* can't read context)
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { loading, error, isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );

  const [showForgot, setShowForgot] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  // Phase 7D: the admin's second step (shown only after the server asks for it).
  const [needCode, setNeedCode] = useState(false);

  const onLogin = async (values: { email: string; password: string; code?: string }) => {
    const code = needCode && values.code ? values.code.trim() : undefined;
    const outcome = await dispatch(loginThunk({ email: values.email, password: values.password, role, ...(code ? { code } : {}) }));
    if (outcome === "code") setNeedCode(true);
  };

  const onForgotPassword = async (values: { email: string }) => {
    try {
      setForgotLoading(true);
      await forgetPassword({ email: values.email });
      setForgotLoading(false);
    } catch (err: any) {
      message.error(err?.message || "Failed to send reset link");
    } finally {
      setForgotLoading(false);
    }
  };

  // Go to the dashboard of the role the server verified, never the one in the URL.
  useEffect(() => {
    if (isAuthenticated && user) {
      setIsRedirecting(true);
      const target = user.role === "client" ? safeClientNext(next) : null;
      router.replace(target ?? homeFor(user.role));
    }
  }, [isAuthenticated, user, router, next]);

  // Show loading spinner while redirecting
  if (isRedirecting || (isAuthenticated && !error)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Spin size="large" />
        <Text type="secondary">Redirecting to dashboard...</Text>
      </div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, marginBottom: 0 }}
        animate={{
          opacity: error ? 1 : 0,
          marginBottom: error ? 20 : 0,
        }}
      >
        {error && <Alert type="error" showIcon message={error} />}
      </motion.div>

      {!showForgot ? (
        // 🔹 Login Form
        <Form layout="vertical" name="login-form" onFinish={onLogin}>
          <Title level={4}>Sign In</Title>

          <Form.Item
            name="email"
            label="Email"
            rules={emailRules("Please input your email")}
          >
            <Input
              prefix={<MailOutlined className="text-primary" />}
              placeholder="example@gmail.com"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Please input your password" }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-primary" />}
              placeholder="********"
            />
          </Form.Item>

          {needCode && (
            <Form.Item
              name="code"
              label="Authenticator code"
              extra="Enter the 6-digit code from your authenticator app, or one of your recovery codes."
              rules={[{ required: true, message: "Please enter the code" }]}
            >
              <Input
                prefix={<SafetyOutlined className="text-primary" />}
                placeholder="123456"
                inputMode="text"
                autoComplete="one-time-code"
                maxLength={20}
                autoFocus
              />
            </Form.Item>
          )}

          <Form.Item>
            <Text
              type="secondary"
              className="cursor-pointer hover:text-blue-500"
              onClick={() => setShowForgot(true)}
            >
              Forgot Password?
            </Text>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Sign In
            </Button>
          </Form.Item>
        </Form>
      ) : (
        // 🔹 Forgot Password Form
        <Form layout="vertical" name="forgot-form" onFinish={onForgotPassword}>
          <Title level={4}>Reset Your Password</Title>
          <Text type="secondary">
            Enter your email address and we'll send you a reset link.
          </Text>

          <Form.Item
            name="email"
            label="Email"
            rules={emailRules("Please input your email")}
          >
            <Input
              prefix={<MailOutlined className="text-primary" />}
              placeholder="example@gmail.com"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={forgotLoading}
            >
              Send Reset Link
            </Button>
          </Form.Item>

          <Form.Item>
            <Text
              type="secondary"
              className="cursor-pointer hover:text-blue-500"
              onClick={() => setShowForgot(false)}
            >
              ← Back to Login
            </Text>
          </Form.Item>
        </Form>
      )}
    </>
  );
};

export default LoginForm;