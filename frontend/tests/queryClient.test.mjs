import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");

test("queryClient skips retries for 4xx/429 errors and retries 5xx/network errors once", async () => {
  const { createServer } = await import(
    pathToFileURL(
      path.join(frontendDir, "node_modules/vite/dist/node/index.js"),
    ).href
  );

  const vite = await createServer({
    root: frontendDir,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const { queryClient } = await vite.ssrLoadModule("/src/lib/queryClient.ts");
    const { CustomApiError } = await vite.ssrLoadModule("/src/api/apiClient.ts");

    const retry = queryClient.getDefaultOptions().queries?.retry;
    assert.equal(typeof retry, "function");

    // 429 and other 4xx errors should not retry
    assert.equal(retry(0, new CustomApiError("Too many requests", 429, "fail")), false);
    assert.equal(retry(0, new CustomApiError("Unauthorized", 401, "fail")), false);
    assert.equal(retry(0, new CustomApiError("Not found", 404, "fail")), false);

    // 5xx and generic network errors should retry once
    assert.equal(retry(0, new CustomApiError("Server error", 500, "error")), true);
    assert.equal(retry(1, new CustomApiError("Server error", 500, "error")), false);
    assert.equal(retry(0, new Error("Network failure")), true);
    assert.equal(retry(1, new Error("Network failure")), false);
  } finally {
    await vite.close();
  }
});
