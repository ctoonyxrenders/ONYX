"use client";
// Chat message text with link safety (Phase 5C-3). OFF by default: with `enabled` false the output
// is exactly the old plain <span>{text}</span> (nothing becomes clickable). When the server enables
// link safety for a TEST run:
//   - http(s):// and www. links become small buttons — never plain <a href> to another site — that
//     open a "You're leaving Onyx Renders" dialog showing the REAL host;
//   - "Stay here" is the default (focused first; Esc / closing = stay);
//   - "Continue to site" opens the page in a new tab with noopener + noreferrer (no
//     reverse-tabnabbing, no referrer);
//   - same-site links navigate normally inside the dashboard; blocked ones stay plain text.
// Text is rendered by React (escaped); nothing is ever injected as HTML. No URL is fetched.
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Modal, Button } from "antd";
import { ExportOutlined } from "@ant-design/icons";
import { LEAVING_TEXT, NOTE_TEXT, classifyLink, findLinkSegments, type LinkVerdict } from "@/lib/externalLinks";

type External = Extract<LinkVerdict, { kind: "external" }>;

export function openExternal(href: string) {
  // New tab without access back to this page, and no referrer.
  window.open(href, "_blank", "noopener,noreferrer");
}

export function MessageText({ text, enabled }: { text: string; enabled?: boolean }) {
  const [pending, setPending] = useState<External | null>(null);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const parts = useMemo(
    () => (enabled ? findLinkSegments(text).map((seg) => (seg.type === "link" ? { ...seg, verdict: classifyLink(seg.value, origin) } : seg)) : null),
    [enabled, text, origin]
  );
  if (!enabled || !parts) return <span>{text}</span>;
  return (
    <span>
      {parts.map((p, i) => {
        if (p.type === "text" || !("verdict" in p)) return <React.Fragment key={i}>{p.value}</React.Fragment>;
        const v = p.verdict;
        if (v.kind === "internal") {
          return (
            <Link key={i} href={v.path} className="underline underline-offset-2">
              {p.value}
            </Link>
          );
        }
        if (v.kind === "blocked") return <React.Fragment key={i}>{p.value}</React.Fragment>;
        return (
          <button
            key={i}
            type="button"
            className="inline cursor-pointer break-all bg-transparent p-0 text-left text-blue-700 underline underline-offset-2 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300"
            onClick={() => setPending(v)}
            aria-haspopup="dialog"
          >
            {p.value}
            <ExportOutlined aria-label="opens an external website" style={{ fontSize: 11, marginLeft: 3 }} />
          </button>
        );
      })}
      <LeavingDialog link={pending} onClose={() => setPending(null)} />
    </span>
  );
}

export function LeavingDialog({ link, onClose }: { link: External | null; onClose: () => void }) {
  return (
    <Modal
      open={!!link}
      title={LEAVING_TEXT.title}
      onCancel={onClose}
      destroyOnHidden
      centered
      width={420}
      footer={[
        <Button key="stay" type="primary" autoFocus onClick={onClose}>
          {LEAVING_TEXT.stay}
        </Button>,
        <Button
          key="go"
          onClick={() => {
            if (link) openExternal(link.href);
            onClose();
          }}
        >
          {LEAVING_TEXT.go}
        </Button>,
      ]}
    >
      {link && (
        <div className="text-sm">
          <p className="mb-1">{LEAVING_TEXT.goesTo}</p>
          <p className="mb-1 break-all text-base font-semibold" data-testid="leaving-host">
            {link.host}
          </p>
          <p className="mb-3 break-all text-xs text-gray-500 dark:text-gray-400">{link.href.length > 200 ? `${link.href.slice(0, 200)}…` : link.href}</p>
          {link.notes.length > 0 && (
            <ul className="mb-3 list-disc pl-5 text-amber-800 dark:text-amber-200">
              {link.notes.map((n) => (
                <li key={n}>{NOTE_TEXT[n]}</li>
              ))}
            </ul>
          )}
          <p className="mb-0">{LEAVING_TEXT.notOurs}</p>
        </div>
      )}
    </Modal>
  );
}
