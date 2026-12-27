// Runtime receipt run: the spec observes each GUI route against this
// repository's own backend, seeded from a committed fixture, and the shared
// reporter (tests/support/runtime-receipt.mjs, rendered from thehub-pr) writes
// .federation/runtime-receipt.json. CI re-runs it in gui-runtime-receipt.yml and
// compares. Retries stay at 0: a receipt counts first attempts only.
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.dirname(frontendRoot);
const frontendPort = process.env.GUI_FRONTEND_PORT || "5173";
const frontendUrl = `http://127.0.0.1:${frontendPort}`;
const backendUrl = "http://127.0.0.1:8000";
const fixture = path.join(frontendRoot, "tests", "fixtures", "runtime-receipt");
// The backend reads a copy, so nothing it does can touch the committed fixture.
const dataRoot = os.tmpdir();
const dataDir = path.join(dataRoot, "centinelas-runtime-receipt-data");
const copyFixture = [
  "import shutil, sys",
  "shutil.rmtree(sys.argv[2], ignore_errors=True)",
  "shutil.copytree(sys.argv[1], sys.argv[2])",
].join("; ");

export default defineConfig({
  testDir: "./tests",
  testMatch: "runtime-receipt.spec.mjs",
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [
    ["line"],
    [
      "./tests/support/runtime-receipt.mjs",
      {
        outputFile: ".federation/runtime-receipt.json",
        boundPaths: [
          "frontend/runtime-receipt.playwright.config.mjs",
          "frontend/tests/runtime-receipt.spec.mjs",
          "frontend/tests/support/runtime-receipt.mjs",
          "frontend/tests/fixtures/runtime-receipt",
          "frontend/package.json",
          "frontend/package-lock.json",
          "frontend/vite.config.js",
          "frontend/index.html",
          "server/backend/requirements.txt",
        ],
      },
    ],
  ],
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  metadata: { backendUrl },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } },
      metadata: { runtimeDevice: "desktop" },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
      metadata: { runtimeDevice: "mobile_web" },
    },
  ],
  webServer: [
    {
      command: `python3 -c "${copyFixture}" "${fixture}" "${dataDir}" && python3 -m uvicorn server.backend.main:app --host 127.0.0.1 --port 8000`,
      cwd: repositoryRoot,
      env: {
        ...process.env,
        ALLOWED_ORIGINS: frontendUrl,
        CENTINELAS_DATA_DIR: dataDir,
        CENTINELAS_DATA_ROOTS: dataRoot,
        PYTHONPATH: [path.join(repositoryRoot, "src"), repositoryRoot, process.env.PYTHONPATH]
          .filter(Boolean)
          .join(path.delimiter),
      },
      url: `${backendUrl}/health`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${frontendPort} --strictPort`,
      cwd: frontendRoot,
      env: {
        ...process.env,
        VITE_API_BASE: backendUrl,
        VITE_FEDERATION_API_BASE_URL: `${backendUrl}/api`,
        VITE_HUB_API_BASE_URL: `${backendUrl}/api`,
        VITE_SKYWATCHER_API_BASE_URL: `${backendUrl}/api`,
      },
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
