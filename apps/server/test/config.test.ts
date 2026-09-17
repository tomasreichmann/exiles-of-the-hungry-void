import assert from "node:assert/strict";
import test from "node:test";
import { getPort } from "../src/config.js";

test("uses 3017 as the default API port", () => {
  const originalPort = process.env.PORT;
  delete process.env.PORT;

  try {
    assert.equal(getPort(), 3017);
  } finally {
    if (originalPort === undefined) delete process.env.PORT;
    else process.env.PORT = originalPort;
  }
});
