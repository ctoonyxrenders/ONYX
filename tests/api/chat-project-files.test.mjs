// Sharing checked project files in Admin and Client chat: the same shared components in both, the
// message carries only the file's ID (the server re-checks it), and Download asks for a
// short-lived link on click. Existing message kinds keep rendering.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const CHATS = { admin: "components/dashboard/admin/chat/Conversation.tsx", client: "app/dashboard/client/chat/page.tsx" };

test("both chats use the same picker, pending chip and message card", () => {
  for (const [who, p] of Object.entries(CHATS)) {
    const s = src(p);
    assert.match(s, /import \{ PendingProjectFile, ProjectFileMessage, ProjectFilePicker, toFileRef \} from "@\/components\/dashboard\/shared\/ChatProjectFile";/, who);
    assert.match(s, /<ProjectFilePicker\s+conversationId=\{(id|conversationId)\}/, who);
    assert.match(s, /\{projectFile && <PendingProjectFile file=\{projectFile\} onRemove=\{\(\) => setProjectFile\(null\)\} \/>\}/, who);
    assert.match(s, /msg\.type === "projectFile" && msg\.metadata\?\.projectFile/, who);
    assert.match(s, /aria-label="Share a project file"/, who);
  }
});

test("the message sends only the file's ID; one attachment per message; history keeps the reference", () => {
  for (const [who, p] of Object.entries(CHATS)) {
    const s = src(p);
    assert.match(s, /projectFileId: sharedFile \? sharedFile\.id : null,/, who);
    assert.ok(!/projectFileUrl|storageKey|getDownloadLink/.test(s), `${who}: no links handled in the chat itself`);
    assert.match(s, /setProjectFile\(null\); \/\/ one attachment per message/, `${who}: choosing a small file drops the project file`);
    assert.match(s, /clearFilePreview\(\); \/\/ one attachment per message/, `${who}: choosing a project file drops the small file`);
    // History mapping is shared since R8 (lib/chatMessages toChatMessage), which keeps metadata.
    assert.match(s, /messages\.map\(toChatMessage\)/, `${who}: history uses the shared mapping`);
    assert.match(fs.readFileSync(path.join(ROOT, "src/lib/chatMessages.ts"), "utf8"), /metadata: msg\.metadata,/, `${who}: history keeps the reference`);
    // Existing message kinds still render.
    for (const kind of ['msg.type === "image"', 'msg.type === "file"', 'msg.type === "video"', 'msg.type === "project"', 'msg.type === "invoice"']) assert.ok(s.includes(kind), `${who}: ${kind}`);
    assert.match(s, /replyTo/, `${who}: replies untouched`);
  }
});

test("download makes a link only when clicked, and shows the server's reason when it can't", () => {
  const c = src("components/dashboard/shared/ChatProjectFile.tsx");
  assert.match(c, /const download = async \(\) => \{[\s\S]*?await getDownloadLink\(file\.id\);[\s\S]*?window\.location\.assign\(url\)/);
  assert.match(c, /message\.error\(e instanceof Error && e\.message \? e\.message : "This file isn't available\."\)/);
  assert.match(c, /getAttachableFiles\(conversationId\)/, "the picker asks by conversation, not by client");
  assert.ok(!/href=\{|<a /.test(c), "no stored links rendered");
  const api = src("app/api/backend/files.ts");
  assert.match(api, /api\.get\("\/files\/attachable", \{ params: \{ conversationId \} \}\)/);
  const t = src("types/api.d.ts");
  assert.match(t, /export interface ProjectFileRef \{/);
  assert.match(t, /projectFile\?: ProjectFileRef;/);
});
