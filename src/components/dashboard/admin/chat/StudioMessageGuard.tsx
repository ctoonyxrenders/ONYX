"use client";
// Studio message guard dialog (Phase 5C-4). Shown only when the SERVER refused a Studio send:
//   - payment details → "Edit message" (default, focused; Esc / × = edit) or "Send anyway" (sends
//     the same message with the server's one-time token; the client sees a "Payment details" notice);
//   - a risky link (5C-4.1) → the same choice; the client then sees a "Be careful" warning;
//   - credential / code / card request → "Edit message" ONLY: there is no way to send it.
// Text is rendered by React (escaped); nothing is injected as HTML; no network calls here.
import React from "react";
import { Modal, Button } from "antd";
import type { GuardPrompt } from "@/hooks/useChatDelivery";
import { GUARD_TEXT } from "@/lib/studioMessageGuard";

export function StudioMessageGuard({ prompt, onEdit, onSendAnyway }: { prompt: GuardPrompt | null; onEdit: () => void; onSendAnyway: (token: string) => void }) {
  const g = prompt?.guard;
  const confirmable = g && (g.kind === "payment_details" || g.kind === "risky_link") ? g : null;
  const pay = g && g.kind === "payment_details" ? g : null;
  const t = pay ? GUARD_TEXT.payment : g && g.kind === "risky_link" ? GUARD_TEXT.link : GUARD_TEXT.credential;
  const footer = [
    <Button key="edit" type="primary" autoFocus onClick={onEdit}>
      {t.edit}
    </Button>,
  ];
  if (confirmable) {
    footer.push(
      <Button key="send" danger onClick={() => onSendAnyway(confirmable.token)}>
        {GUARD_TEXT.payment.send}
      </Button>
    );
  }
  return (
    <Modal open={!!g} title={t.title} onCancel={onEdit} destroyOnHidden centered width={460} footer={footer}>
      {g && (
        <div className="text-sm" data-testid="studio-guard" data-kind={g.kind}>
          <p className="mb-2">{t.lead}</p>
          {pay && <p className="mb-2 font-semibold">{GUARD_TEXT.payment.why(pay.topics)}</p>}
          <p className="mb-2">{t.after}</p>
          <p className="mb-0 text-amber-800 dark:text-amber-200">{t.compromised}</p>
        </div>
      )}
    </Modal>
  );
}
