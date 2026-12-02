"use client";
// Phase 7D — admin two-step sign-in (authenticator app). Same card style as Notifications.
// Turning it on is a confirmed, three-part flow so the admin can't lock themselves out:
//   1. current password → a set-up key (and an otpauth link for phones);
//   2. a code from the app proves it works → only then is it switched on;
//   3. 10 one-time recovery codes are shown ONCE (copy / download) before closing.
// Secrets and codes are only held in this component's state and never logged.
import React, { useCallback, useEffect, useState } from "react";
import { Button, Checkbox, Input, Switch } from "antd";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import {
  confirmTwoStep,
  getTwoStepStatus,
  newRecoveryCodes,
  startTwoStepSetup,
  turnOffTwoStep,
  type TwoStepSetup,
  type TwoStepStatus,
} from "@/app/api/backend/auth";

type Mode = "idle" | "password" | "scan" | "codes" | "off" | "regen";

export default function TwoStepSettings() {
  const [status, setStatus] = useState<TwoStepStatus | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<TwoStepSetup | null>(null);
  const [codes, setCodes] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await getTwoStepStatus();
    if (res?.success && res.data) setStatus(res.data);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const reset = () => {
    setMode("idle");
    setPassword("");
    setCode("");
    setSetup(null);
    setError(null);
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const begin = () =>
    run(async () => {
      const res = await startTwoStepSetup(password);
      if (res?.success && res.data) {
        setSetup(res.data);
        setPassword("");
        setMode("scan");
      } else setError(res?.message || "Couldn't start the set-up. Please try again.");
    });

  const confirm = () =>
    run(async () => {
      const res = await confirmTwoStep(code.trim());
      if (res?.success && res.data) {
        try {
          localStorage.setItem("token", res.data.token); // this session continues; others are signed out
        } catch {}
        setCodes(res.data.recoveryCodes);
        setSetup(null);
        setCode("");
        setSaved(false);
        setMode("codes");
        void load();
      } else setError(res?.message || "That code didn't work. Please try again.");
    });

  const turnOff = () =>
    run(async () => {
      const res = await turnOffTwoStep(password, code.trim());
      if (res?.success) {
        toast.success("Two-step sign-in is off.");
        reset();
        void load();
      } else setError(res?.message || "Couldn't turn it off. Please try again.");
    });

  const regenerate = () =>
    run(async () => {
      const res = await newRecoveryCodes(password, code.trim());
      if (res?.success && res.data) {
        setCodes(res.data.recoveryCodes);
        setPassword("");
        setCode("");
        setSaved(false);
        setMode("codes");
        void load();
      } else setError(res?.message || "Couldn't create new codes. Please try again.");
    });

  const copyCodes = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      toast.success("Recovery codes copied.");
    } catch {
      toast.error("Couldn't copy. Please write the codes down.");
    }
  };
  const downloadCodes = () => {
    const blob = new Blob([`Onyx Renders admin recovery codes\nEach code works once.\n\n${codes.join("\n")}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "onyx-renders-recovery-codes.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const finishCodes = () => {
    setCodes([]);
    reset();
  };

  const on = !!status?.enabled;
  const description = !status
    ? "Checking…"
    : !status.available && !on
      ? "Two-step sign-in isn't available on this server yet."
      : on
        ? `On. Signing in needs your password and a code from your authenticator app. ${status.recoveryCodesLeft} recovery code${status.recoveryCodesLeft === 1 ? "" : "s"} left.`
        : "Add a second step to the admin sign-in: a 6-digit code from an authenticator app on your phone.";

  return (
    <section className="bg-white rounded-xl shadow-sm border p-4 sm:p-6 mt-8" aria-labelledby="two-step-settings">
      <h2 id="two-step-settings" className="flex items-center text-lg font-semibold text-gray-900 mb-4">
        <ShieldCheck className="w-5 h-5 mr-2 text-gray-500" aria-hidden /> Two-step sign-in
      </h2>

      <div className="flex items-start justify-between gap-4 py-2">
        <div>
          <p className="font-medium text-gray-900" id="two-step-label">Authenticator app</p>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
        <Switch
          checked={on}
          loading={!status}
          disabled={!status || (!status.available && !on) || mode !== "idle"}
          onChange={() => setMode(on ? "off" : "password")}
          aria-labelledby="two-step-label"
        />
      </div>

      {on && mode === "idle" && (
        <div className="pt-2">
          <Button onClick={() => setMode("regen")}>New recovery codes</Button>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 mt-3" role="alert">
          {error}
        </p>
      )}

      {mode === "password" && (
        <div className="border-t mt-2 pt-4 space-y-3 max-w-md">
          <p className="text-sm text-gray-700">Enter your current password to start.</p>
          <Input.Password value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Current password" autoComplete="current-password" onPressEnter={begin} />
          <div className="flex gap-2">
            <Button type="primary" loading={busy} disabled={!password} onClick={begin}>Continue</Button>
            <Button onClick={reset} disabled={busy}>Cancel</Button>
          </div>
        </div>
      )}

      {mode === "scan" && setup && (
        <div className="border-t mt-2 pt-4 space-y-3 max-w-md">
          <p className="text-sm text-gray-700">
            In your authenticator app (for example Google Authenticator, Microsoft Authenticator or 1Password), add an account with this set-up key:
          </p>
          <p className="font-mono text-base tracking-wider bg-gray-50 border rounded px-3 py-2 select-all break-all" aria-label="Set-up key">{setup.secret}</p>
          <p className="text-sm text-gray-500">
            On this phone? <a href={setup.otpauthUrl} className="text-blue-600 underline">Open in your authenticator app</a>.
          </p>
          <p className="text-sm text-gray-700">Then enter the 6-digit code the app shows. Two-step sign-in is only switched on once this code works.</p>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" inputMode="numeric" autoComplete="one-time-code" maxLength={6} onPressEnter={confirm} />
          <div className="flex gap-2">
            <Button type="primary" loading={busy} disabled={!/^\d{6}$/.test(code.trim())} onClick={confirm}>Turn on</Button>
            <Button onClick={reset} disabled={busy}>Cancel</Button>
          </div>
        </div>
      )}

      {mode === "codes" && codes.length > 0 && (
        <div className="border-t mt-2 pt-4 space-y-3 max-w-md">
          <p className="text-sm font-medium text-gray-900">Save your recovery codes</p>
          <p className="text-sm text-gray-700">
            If you lose your phone, each of these codes signs you in once instead of an app code. They won&apos;t be shown again.
          </p>
          <ul className="grid grid-cols-2 gap-2 font-mono text-sm bg-gray-50 border rounded p-3" aria-label="Recovery codes">
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copyCodes}>Copy</Button>
            <Button onClick={downloadCodes}>Download .txt</Button>
          </div>
          <Checkbox checked={saved} onChange={(e) => setSaved(e.target.checked)}>I&apos;ve saved these codes somewhere safe</Checkbox>
          <div>
            <Button type="primary" disabled={!saved} onClick={finishCodes}>Done</Button>
          </div>
        </div>
      )}

      {(mode === "off" || mode === "regen") && (
        <div className="border-t mt-2 pt-4 space-y-3 max-w-md">
          <p className="text-sm text-gray-700">
            {mode === "off" ? "To turn two-step sign-in off" : "To replace your recovery codes"}, enter your password and a code from your app (or a recovery code).
          </p>
          <Input.Password value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Current password" autoComplete="current-password" />
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" autoComplete="one-time-code" maxLength={20} onPressEnter={mode === "off" ? turnOff : regenerate} />
          <div className="flex gap-2">
            <Button type="primary" danger={mode === "off"} loading={busy} disabled={!password || !code.trim()} onClick={mode === "off" ? turnOff : regenerate}>
              {mode === "off" ? "Turn off" : "Create new codes"}
            </Button>
            <Button onClick={reset} disabled={busy}>Cancel</Button>
          </div>
        </div>
      )}
    </section>
  );
}
