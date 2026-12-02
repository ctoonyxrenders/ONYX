// Unit: visitor IP is only taken from platform-controlled headers.
import test from "node:test";
import assert from "node:assert/strict";
import { clientIp } from "../../src/lib/clientIp.ts";

const h = (o) => new Headers(o);
const withEnv = (env, fn) => {
  const keep = { CLIENT_IP_SOURCE: process.env.CLIENT_IP_SOURCE, VERCEL: process.env.VERCEL };
  Object.assign(process.env, env);
  for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k];
  try {
    return fn();
  } finally {
    for (const [k, v] of Object.entries(keep)) v === undefined ? delete process.env[k] : (process.env[k] = v);
  }
};

test("default (local, no platform): no trusted IP, headers ignored", () => {
  withEnv({ CLIENT_IP_SOURCE: undefined, VERCEL: undefined }, () => {
    assert.equal(clientIp(h({ "x-forwarded-for": "1.2.3.4", "x-real-ip": "1.2.3.4" })), null);
  });
});

test("Vercel: x-real-ip only", () => {
  withEnv({ CLIENT_IP_SOURCE: undefined, VERCEL: "1" }, () => {
    assert.equal(clientIp(h({ "x-real-ip": "198.51.100.7", "x-forwarded-for": "6.6.6.6" })), "198.51.100.7");
    assert.equal(clientIp(h({ "x-forwarded-for": "6.6.6.6" })), null);
    assert.equal(clientIp(h({ "x-real-ip": "not-an-ip" })), null);
  });
});

test("xff-hops:N takes the Nth entry from the right; spoofed left entries are ignored", () => {
  withEnv({ CLIENT_IP_SOURCE: "xff-hops:1" }, () => {
    assert.equal(clientIp(h({ "x-forwarded-for": "6.6.6.6, 203.0.113.9" })), "203.0.113.9");
    assert.equal(clientIp(h({ "x-forwarded-for": "::ffff:203.0.113.9" })), "203.0.113.9");
  });
  withEnv({ CLIENT_IP_SOURCE: "xff-hops:2" }, () => {
    assert.equal(clientIp(h({ "x-forwarded-for": "6.6.6.6, 203.0.113.9, 10.0.0.2" })), "203.0.113.9");
    assert.equal(clientIp(h({ "x-forwarded-for": "203.0.113.9" })), null, "chain shorter than expected");
  });
  withEnv({ CLIENT_IP_SOURCE: "xff-hops:abc" }, () => assert.equal(clientIp(h({ "x-forwarded-for": "1.2.3.4" })), null));
});
