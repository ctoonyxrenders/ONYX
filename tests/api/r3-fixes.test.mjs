// QA R3 follow-up (website): no request to the non-existent /api/clients route, no reference to the
// missing /default-avatar.png (initials instead), and admin accounts still named "Client" (the old
// default) are shown as "Admin" — display only, stored data untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { displayName, initials } from "@/lib/avatar";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");

test("displayName: admins named 'Client' (old default) or unnamed show as 'Admin'; real names unchanged", () => {
  assert.equal(displayName("Client", "admin"), "Admin");
  assert.equal(displayName("  ", "admin"), "Admin");
  assert.equal(displayName(undefined, "admin"), "Admin");
  assert.equal(displayName("Sam Studio", "admin"), "Sam Studio");
  assert.equal(displayName("Client", "client"), "Client", "clients keep their names");
  assert.equal(displayName("Alice Test", "client"), "Alice Test");
  assert.equal(displayName("", "client"), "Client");
  assert.equal(initials(displayName("Client", "admin")), "A");
});

test("admin Invoices page no longer calls the non-existent /api/clients route", () => {
  const s = src("components/dashboard/admin/InvoiceList.tsx");
  assert.ok(!/fetch\("\/api\/clients"\)/.test(s));
  assert.ok(!/setClients|useState<\{ id: number; name: string \}\[\]>/.test(s), "unused state removed");
  assert.match(s, /fetchProjects\(\);/, "projects for the form still load");
  const apiRoutes = path.join(ROOT, "src/app/api/clients");
  assert.ok(!fs.existsSync(apiRoutes), "(and there is indeed no such route)");
});

test("admin Settings: photo when there is one, initials otherwise — never the missing default image", () => {
  const s = src("app/dashboard/admin/setting/page.tsx");
  assert.ok(!s.includes("/default-avatar.png"));
  assert.match(s, /imageSrc\(profileData\?\.profilePic\) \?/);
  assert.match(s, /\{initials\(displayName\(profileData\?\.name, "admin"\)\)\}/);
  assert.match(s, /\{displayName\(profileData\?\.name, "admin"\)\}/, "name shown via displayName");
  for (const p of ["app", "components"]) {
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    for (const f of walk(path.join(ROOT, "src", p)).filter((f) => /\.tsx?$/.test(f))) {
      assert.ok(!fs.readFileSync(f, "utf8").includes("/default-avatar.png"), `${path.relative(ROOT, f)} references the missing image`);
    }
  }
});

test("client chat shows the studio's messages under 'Admin', not the old 'Client' default", () => {
  const s = src("app/dashboard/client/chat/page.tsx");
  assert.match(s, /const senderName = isMe \? "Me" : displayName\(msg\.senderInfo\?\.name, msg\.senderInfo\?\.role\)/);
  assert.match(s, /displayName\(msg\.replyTo\.senderInfo\?\.name, msg\.replyTo\.senderInfo\?\.role\)/);
  assert.match(s, /displayName\(replyingTo\.senderInfo\?\.name, replyingTo\.senderInfo\?\.role\)/);
});
