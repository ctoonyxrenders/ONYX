// apiWrapper must never throw: network failures, missing responses and odd error values all
// become the usual { success: false, … } result with a safe, user-facing message.
import { test } from "node:test";
import assert from "node:assert/strict";
import { apiWrapper, apiErrorMessage, NETWORK_ERROR_MESSAGE, UNEXPECTED_ERROR_MESSAGE } from "@/app/api/backend/wrapper-api";

const SHAPE = ["success", "statusCode", "message", "data", "meta"];
const axiosError = (extra) => Object.assign(new Error("Request failed"), { name: "AxiosError", isAxiosError: true, config: { data: '{"password":"P@ss-secret"}' }, ...extra });
const failing = (err) => () => Promise.reject(err);

test("network failure (no response) → safe result, no crash", async () => {
  for (const showToast of [false, true]) {
    const r = await apiWrapper(failing(axiosError({ code: "ERR_NETWORK", request: {} })), { showToast });
    assert.deepEqual(Object.keys(r), SHAPE);
    assert.deepEqual(r, { success: false, statusCode: 500, message: NETWORK_ERROR_MESSAGE, data: null, meta: null });
  }
});

test("timeout (ECONNABORTED, no response) → connection message", async () => {
  const r = await apiWrapper(failing(axiosError({ code: "ECONNABORTED" })));
  assert.equal(r.message, NETWORK_ERROR_MESSAGE);
});

test("server error with JSON message → that message and the server's HTTP status", async () => {
  const r = await apiWrapper(failing(axiosError({ response: { status: 400, data: { success: false, message: "Email or Password is incorrect." } } })));
  assert.deepEqual(r, { success: false, statusCode: 400, message: "Email or Password is incorrect.", data: null, meta: null });
  const gone = await apiWrapper(failing(axiosError({ response: { status: 404, data: { success: false, message: "Invoice not found" } } })));
  assert.equal(gone.statusCode, 404, "a deleted record is told apart from a failure");
  const odd = await apiWrapper(failing(axiosError({ response: { status: "x", data: {} } })));
  assert.equal(odd.statusCode, 500);
});

test("plain-text body: short text shown, HTML error pages and long bodies are not", () => {
  assert.equal(apiErrorMessage(axiosError({ response: { status: 400, data: "Invalid or expired token" } })), "Invalid or expired token");
  assert.equal(apiErrorMessage(axiosError({ response: { status: 502, data: "<html><body>502 Bad Gateway</body></html>" } })), UNEXPECTED_ERROR_MESSAGE);
  assert.equal(apiErrorMessage(axiosError({ response: { status: 500, data: "x".repeat(500) } })), UNEXPECTED_ERROR_MESSAGE);
  assert.equal(apiErrorMessage(axiosError({ response: { status: 500, data: { message: "" } } })), UNEXPECTED_ERROR_MESSAGE);
});

test("non-axios errors and odd thrown values never crash and never leak", async () => {
  for (const thrown of [new TypeError("x is undefined"), null, undefined, "boom", 42, {}]) {
    const r = await apiWrapper(failing(thrown), { showToast: true });
    assert.equal(r.success, false);
    assert.equal(r.message, UNEXPECTED_ERROR_MESSAGE);
  }
  // The request body (password) is never part of the message.
  const r = await apiWrapper(failing(axiosError({ request: {} })));
  assert.ok(!r.message.includes("P@ss-secret"));
});

test("successful calls pass through unchanged", async () => {
  const ok = { success: true, statusCode: 200, message: "Done", data: { id: 1 }, meta: null };
  assert.deepEqual(await apiWrapper(() => Promise.resolve(ok), { showToast: true }), ok);
  const notOk = { success: false, statusCode: 403, message: "Not allowed", data: null, meta: null };
  assert.deepEqual(await apiWrapper(() => Promise.resolve(notOk)), notOk);
});
