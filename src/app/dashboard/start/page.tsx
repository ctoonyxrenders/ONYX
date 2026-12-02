"use client";
// "Let's Talk" — start a private discussion with the studio without a proposal, project or
// invitation. Visitors create a client account (the server signs it in at once — no second
// sign-in) or sign in, and land straight in their messages. Someone already signed in goes
// directly to their chat. Accounts, roles and conversations are enforced on the server.
import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Button, Form, Input, Spin, Tabs, Typography } from "antd";
import { LockOutlined, MailOutlined, UserOutlined, BankOutlined, PhoneOutlined } from "@ant-design/icons";
import LoginForm from "@/components/dashboard/Login";
import { registerThunk } from "@/app/store/slices/authSlice";
import type { AppDispatch, RootState } from "@/app/store/store";
import { emailRules } from "@/lib/emailRules";
import { confirmPasswordRules, newPasswordRules } from "@/lib/passwordPolicy";
import { CHAT_PATH } from "@/lib/dashboardRoutes";

const { Text } = Typography;
type RegisterValues = { name: string; email: string; password: string; confirmPassword: string; companyName?: string; phoneNo?: string; website?: string };

function RegisterForm({ onExists }: { onExists: (email: string) => void }) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [problem, setProblem] = useState<{ text: string; exists: boolean; email: string } | null>(null);

  const onFinish = async (values: RegisterValues) => {
    setSubmitting(true);
    setProblem(null);
    const r = await dispatch(registerThunk({ ...values, website: values.website ?? "" }));
    if (r.ok) {
      router.replace(CHAT_PATH.client); // signed in by the server: straight to the messages
      return;
    }
    setSubmitting(false);
    setProblem({ text: r.message, exists: r.status === 409, email: values.email });
  };

  return (
    <Form layout="vertical" name="register-form" onFinish={onFinish} requiredMark={false} disabled={submitting}>
      {problem && (
        <Alert
          className="mb-4"
          type="error"
          showIcon
          message={problem.text}
          action={problem.exists ? <Button size="small" onClick={() => onExists(problem.email)}>Sign in</Button> : undefined}
        />
      )}
      <Form.Item name="name" label="Your name" rules={[{ required: true, whitespace: true, message: "Please enter your name" }, { min: 2, max: 100, message: "2–100 characters" }]}>
        <Input prefix={<UserOutlined className="text-primary" />} autoComplete="name" maxLength={100} />
      </Form.Item>
      <Form.Item name="email" label="Email" rules={emailRules("Please enter your email")}>
        <Input prefix={<MailOutlined className="text-primary" />} autoComplete="email" inputMode="email" placeholder="you@company.com" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={newPasswordRules} hasFeedback>
        <Input.Password prefix={<LockOutlined className="text-primary" />} autoComplete="new-password" />
      </Form.Item>
      <Form.Item name="confirmPassword" label="Confirm password" dependencies={["password"]} rules={confirmPasswordRules("password")} hasFeedback>
        <Input.Password prefix={<LockOutlined className="text-primary" />} autoComplete="new-password" />
      </Form.Item>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <Form.Item name="companyName" label={<span>Company <Text type="secondary">(optional)</Text></span>} rules={[{ max: 150, message: "At most 150 characters" }]}>
          <Input prefix={<BankOutlined className="text-primary" />} autoComplete="organization" maxLength={150} />
        </Form.Item>
        <Form.Item name="phoneNo" label={<span>Phone <Text type="secondary">(optional)</Text></span>} rules={[{ max: 30, message: "At most 30 characters" }]}>
          <Input prefix={<PhoneOutlined className="text-primary" />} autoComplete="tel" inputMode="tel" maxLength={30} />
        </Form.Item>
      </div>
      {/* Left empty by people; bots that fill every field are refused by the server. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <Form.Item name="website" label="Website">
          <Input tabIndex={-1} autoComplete="off" />
        </Form.Item>
      </div>
      <Form.Item className="mb-2">
        <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
          Create account and start chatting
        </Button>
      </Form.Item>
      <p className="m-0 text-center text-xs text-gray-500">
        No proposal or project needed. You&apos;ll be signed in and taken straight to your messages.
      </p>
    </Form>
  );
}

function StartContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { isAuthenticated, user, loading } = useSelector((s: RootState) => s.auth);
  const [tab, setTab] = useState<"register" | "signin">(params.get("tab") === "signin" ? "signin" : "register");
  const [signInEmail, setSignInEmail] = useState<string | null>(null);
  // The first render must match the server's HTML (the session state can settle before this part
  // hydrates), so the spinner stays until after hydration.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  // Already signed in (or just signed in here): go to that account's own chat.
  useEffect(() => {
    if (!loading && isAuthenticated && user && (user.role === "client" || user.role === "admin")) router.replace(CHAT_PATH[user.role]);
  }, [loading, isAuthenticated, user, router]);

  if (!hydrated || loading || (isAuthenticated && user)) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3" role="status">
        <Spin size="large" />
        <Text type="secondary">{!hydrated || loading ? "Checking your session…" : "Opening your messages…"}</Text>
      </div>
    );
  }

  return (
    <Tabs
      activeKey={tab}
      onChange={(k) => setTab(k as "register" | "signin")}
      centered
      items={[
        { key: "register", label: "Create account", children: <RegisterForm onExists={(email) => { setSignInEmail(email); setTab("signin"); }} /> },
        {
          key: "signin",
          label: "Sign in",
          children: (
            <>
              {signInEmail && <Alert className="mb-4" type="info" showIcon message={`Sign in with ${signInEmail} to continue your conversation.`} />}
              <LoginForm role="client" next={CHAT_PATH.client} />
            </>
          ),
        },
      ]}
    />
  );
}

export default function StartDiscussionPage() {
  return (
    <div className="poppins flex min-h-screen items-center justify-center bg-[#bac3c833] p-4">
      <div className="relative w-full max-w-lg">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl sm:p-8">
          <div className="mb-6 text-center">
            <Link href="/" aria-label="Onyx Renders home" className="mb-4 inline-flex">
              <Image src="/logo/logo-without-text-theme.svg" alt="" width={64} height={64} priority />
            </Link>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-[#114046] sm:text-3xl">Let&apos;s talk about your project</h1>
            <p className="m-0 text-gray-600">A private conversation with the Onyx Renders team.</p>
          </div>
          <Suspense fallback={<Spin />}>
            <StartContent />
          </Suspense>
        </div>
        <p className="mt-4 text-center text-xs text-gray-500">
          Prefer a detailed brief? <Link href="/request-a-proposal/" className="text-[#114046] underline">Request a proposal</Link>
        </p>
      </div>
    </div>
  );
}
