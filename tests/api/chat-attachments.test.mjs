// Priority 5 — chat attachments: the picker offers only the server's allowlist, files are checked
// with the server's limits and messages before uploading, and the server's verdict (type and
// error message) is what the chat uses.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHAT_ATTACHMENT_ACCEPT, CHAT_ATTACHMENT_LABELS, chatAttachmentKind, checkChatAttachment } from "@/lib/chatAttachments";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const MB = 1024 * 1024;
const f = (name, size = 10) => new File([new Uint8Array(size)], name);

test("picker offers exactly the enabled types (no image/*, video/*, SVG, SKP or RVT)", () => {
  assert.equal(CHAT_ATTACHMENT_ACCEPT, ".jpg,.jpeg,.png,.webp,.pdf,.docx,.xlsx,.dwg,.zip");
  assert.equal(CHAT_ATTACHMENT_LABELS, "JPG, PNG, WEBP, PDF, DOCX, XLSX, DWG, ZIP");
});

test("pre-upload check uses the server's messages", () => {
  for (const ok of ["a.jpg", "A.JPEG", "b.png", "c.webp", "d.pdf", "e.docx", "f.xlsx", "g.dwg", "h.zip"]) assert.equal(checkChatAttachment(f(ok)), null, ok);
  for (const bad of ["x.exe", "x.svg", "x.html", "x.skp", "x.rvt", "x.txt", "x.mp4", "x.jpg.exe", "noext", ".png"]) {
    assert.equal(checkChatAttachment(f(bad)), "This file type isn't allowed. You can send: JPG, PNG, WEBP, PDF, DOCX, XLSX, DWG, ZIP.", bad);
  }
  assert.equal(checkChatAttachment(f("a.png", 0)), "The file is empty.");
  assert.equal(checkChatAttachment(f("big.pdf", 10 * MB + 1)), "The file is too large (maximum 10 MB for PDF files).");
  assert.equal(checkChatAttachment(f("ok.zip", 10 * MB)), null);
});

test("previews only for JPG/PNG/WEBP; decided by extension, like the server", () => {
  assert.equal(chatAttachmentKind(f("r.WEBP")), "image");
  assert.equal(chatAttachmentKind(f("plan.pdf")), "file");
  assert.equal(chatAttachmentKind(new File([new Uint8Array(4)], "trick.pdf", { type: "image/png" })), "file", "browser-declared type ignored");
});

test("both chat screens use the shared rules and show the server's verdict", () => {
  for (const p of ["components/dashboard/admin/chat/Conversation.tsx", "app/dashboard/client/chat/page.tsx"]) {
    const s = src(p);
    assert.match(s, /accept=\{CHAT_ATTACHMENT_ACCEPT\}/, p);
    assert.ok(!/accept="image\/\*|video\/\*/.test(s), `${p}: old wildcard picker gone`);
    assert.match(s, /const problem = checkChatAttachment\(file\);/, p);
    assert.match(s, /messageType = uploadRes\.data\.fileType \?\? filePreview\.type;/, p);
    assert.match(s, /message\.error\(\{ content: uploadRes\.message \|\| "File upload failed", key: "upload" \}\)/, p);
    // Existing messages keep rendering: image previews, files, and older video messages.
    assert.match(s, /msg\.type === "image"/);
    assert.match(s, /msg\.type === "video"/);
    assert.match(s, /msg\.type === "file"/);
  }
  assert.match(src("app/api/backend/chat.ts"), /fileType\?: "image" \| "file"/);
});
