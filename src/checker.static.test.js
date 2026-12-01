const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { canStoreStatic, headersForReplay } = require("./checker");

describe("static replay", () => {
  it("stores script and stylesheet GET 200", () => {
    assert.equal(canStoreStatic("GET", "script", {}, 200), true);
    assert.equal(canStoreStatic("GET", "stylesheet", {}, 200), true);
  });

  it("does not store documents, xhr, errors, or non-GET", () => {
    assert.equal(canStoreStatic("GET", "document", {}, 200), false);
    assert.equal(canStoreStatic("GET", "xhr", {}, 200), false);
    assert.equal(canStoreStatic("GET", "fetch", {}, 200), false);
    assert.equal(canStoreStatic("GET", "script", {}, 404), false);
    assert.equal(canStoreStatic("POST", "script", {}, 200), false);
  });

  it("skips responses that differ by user agent or must not be stored", () => {
    assert.equal(canStoreStatic("GET", "script", { vary: "Accept-Encoding, User-Agent" }, 200), false);
    assert.equal(canStoreStatic("GET", "script", { vary: "*" }, 200), false);
    assert.equal(canStoreStatic("GET", "stylesheet", { "cache-control": "no-store" }, 200), false);
    assert.equal(canStoreStatic("GET", "script", { vary: "Accept-Encoding" }, 200), true);
  });

  it("drops wire-only headers so the decoded body stays valid", () => {
    const headers = headersForReplay({
      "content-type": "application/javascript",
      "content-encoding": "gzip",
      "content-length": "10",
      "transfer-encoding": "chunked",
    });
    assert.deepEqual(headers, { "content-type": "application/javascript" });
  });
});
