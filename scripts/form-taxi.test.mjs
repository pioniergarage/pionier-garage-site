import assert from "node:assert/strict";
import { test } from "node:test";
import { formCode, formMode, submitForm } from "../src/utils/form-taxi.mjs";

test("route the two forms independently and reject unsafe or incomplete configuration", () => {
  assert.equal(formCode("contact", "", ""), "");
  assert.equal(formCode("contact", "a1", "b2"), "a1");
  assert.equal(formCode("partner", "a1", "b2"), "b2");
  assert.throws(() => formCode("unknown", "a1", "b2"));
  for (const pair of [["a1", ""], [undefined, "b2"], ["a1", "a1"], ["https://other.invalid", "b2"]]) {
    assert.throws(() => formCode("contact", ...pair));
  }
});

test("loopback previews never send requests, even with live build codes", async t => {
  const request = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected submission"));
  for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
    for (const code of ["", "abc"]) {
      assert.equal(await submitForm(host, code, new FormData()), "preview");
    }
  }
  assert.equal(formMode("pg.example", ""), "unavailable");
  await assert.rejects(submitForm("pg.example", "", new FormData()));
  await assert.rejects(submitForm("pg.example", "../unexpected", new FormData()));
  assert.equal(request.mock.callCount(), 0);
});

test("send only the submitted fields to the selected endpoint and require confirmation", async t => {
  const data = new FormData();
  data.set("email", "test@example.invalid");
  const request = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true }));
  assert.equal(await submitForm("pg.example", "abc", data), "sent");
  assert.equal(request.mock.callCount(), 1);
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://form.taxi/s/abc");
  assert.equal(options.method, "POST");
  assert.equal(options.body, data);
  assert.equal(options.headers.Accept, "application/json");
  assert.equal(options.credentials, "omit");
  assert.equal(options.referrerPolicy, "strict-origin");
  assert.equal(options.redirect, "error");
  assert.ok(options.signal instanceof AbortSignal);
});

test("errors, rejection, malformed responses and timeouts cannot report success", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  await assert.rejects(submitForm("pg.example", "abc", new FormData()));
  for (const response of [
    Response.json({ success: false }),
    Response.json({ success: true }, { status: 429 }),
    new Response("Not JSON"),
  ]) {
    request.mock.mockImplementation(async () => response);
    await assert.rejects(submitForm("pg.example", "abc", new FormData()));
  }
  request.mock.mockImplementation(async () => { throw new DOMException("timeout", "TimeoutError"); });
  await assert.rejects(submitForm("pg.example", "abc", new FormData()));
});
