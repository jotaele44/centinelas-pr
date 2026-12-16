// Runtime receipt spec. Each test makes one observation in a real browser
// against this repository's backend (seeded from tests/fixtures/runtime-receipt)
// and records it with check(); the shared reporter turns the records into
// .federation/runtime-receipt.json. What each dimension must cover is the rule in
// thehub-pr federation-audit/README.md, "Runtime receipts":
//
//   data      every route of an active capability that declares backend
//             endpoints: the page renders, a backend request returns 2xx, none
//             returns 400 or more, and the page raises no error;
//   identity  an intake item's id agrees across the list, the URL, the page and
//             GET /items/{id};
//   geometry  no map surface on any route (Centinelas draws no geometry; the
//             contract names Spiderweb as the geometry authority);
//   device    every route on desktop and on mobile web renders without errors or
//             horizontal overflow, with backend data where the route has any.
//
// Routes come from .federation/gui-capabilities.json, so a new route is covered,
// or fails, without editing this file. A route with parameters is reached by
// following the first link to it from its list page. A route the manifest lists
// under discovery.implicit_routes is a page the backend serves itself (the water
// disruption console, which /water-disruption embeds), so it is opened on the
// backend's origin.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { check } from "./support/runtime-receipt.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.join(here, "..", "..", ".federation", "gui-capabilities.json"), "utf8"),
);
const active = manifest.capabilities.filter((capability) => (capability.status ?? "active") === "active");
const unique = (items) => [...new Set(items)].sort();
const ROUTES = unique(active.flatMap((capability) => capability.frontend?.routes ?? []));
const BACKED = new Set(
  active
    .filter((capability) => capability.backend?.endpoints?.length)
    .flatMap((capability) => capability.frontend?.routes ?? []),
);
// Where to find a link to each route that has parameters.
const LIST_PAGES = {
  "/matters/:id": "/matters",
  "/entidad/:slug": "/entidades",
  "/pipeline/:itemId": "/pipeline",
};
const IMPLICIT = new Set((manifest.discovery?.implicit_routes ?? []).map((entry) => entry.path));
const MAP_SURFACE = ".leaflet-container, .maplibregl-map, .mapboxgl-map, .ol-viewport, canvas";
const NOT_FOUND = /p[áa]gina no encontrada|page not found/i;

function backendOrigin() {
  return new URL(test.info().config.metadata.backendUrl).origin;
}

async function resolve(page, route) {
  if (IMPLICIT.has(route)) return `${backendOrigin()}${route}`;
  if (!route.includes(":")) return route;
  const listPage = LIST_PAGES[route];
  if (!listPage) throw new Error(`no list page is known for ${route}`);
  await page.goto(listPage, { waitUntil: "networkidle" });
  const prefix = route.slice(0, route.indexOf(":"));
  const link = page.locator(`a[href^="${prefix}"]`).first();
  await expect(link, `no link to ${route} on ${listPage}`).toBeVisible();
  return link.getAttribute("href");
}

async function visit(page, url) {
  const origin = backendOrigin();
  const responses = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    const target = new URL(response.url());
    if (target.origin === origin) {
      responses.push(`${response.request().method()} ${target.pathname} ${response.status()}`);
    }
  });
  page.on("requestfailed", (request) => {
    const target = new URL(request.url());
    const reason = request.failure()?.errorText ?? "failed";
    if (target.origin === origin && !reason.includes("ERR_ABORTED")) {
      responses.push(`${request.method()} ${target.pathname} ${reason}`);
    }
  });
  const answer = await page.goto(url, { waitUntil: "networkidle" });
  expect(answer?.ok(), `${url} answered ${answer?.status()}`).toBe(true);
  if (new URL(page.url()).origin !== origin) {
    await expect(page.locator("#root")).toBeVisible();
  }
  await expect(page.locator("body")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(NOT_FOUND);
  await expect(page.getByRole("heading", { name: "404", exact: true })).toHaveCount(0);
  return { responses, errors };
}

function assertHealthy({ responses, errors }, needsBackend) {
  expect(errors, `page errors: ${errors.join(" | ")}`).toEqual([]);
  const failed = responses.filter((entry) => !/ 2\d\d$| 3\d\d$/.test(entry));
  expect(failed, `failed backend responses: ${failed.join(", ")}`).toEqual([]);
  if (needsBackend) {
    expect(responses.length, "no backend request was made").toBeGreaterThan(0);
  }
  return unique(responses).join(", ") || "no backend request";
}

const desktopOnly = () =>
  test.skip(test.info().project.metadata.runtimeDevice !== "desktop", "observed on desktop");

for (const route of ROUTES) {
  if (BACKED.has(route)) {
    test(`data ${route}`, async ({ page }) => {
      desktopOnly();
      await check("data", { id: `data:${route}`, kind: "route_backend_data", target: route }, async () => {
        const url = await resolve(page, route);
        return `${url}: ${assertHealthy(await visit(page, url), true)}`;
      });
    });
  }

  test(`geometry ${route}`, async ({ page }) => {
    desktopOnly();
    await check("geometry", { id: `geometry:${route}`, kind: "geometry_absent", target: route }, async () => {
      const url = await resolve(page, route);
      await visit(page, url);
      let surfaces = 0;
      for (const frame of page.frames()) surfaces += await frame.locator(MAP_SURFACE).count();
      expect(surfaces, `map surfaces on ${url}`).toBe(0);
      return `${url}: no map surface in ${page.frames().length} frame(s)`;
    });
  });

  test(`device ${route}`, async ({ page }) => {
    const device = test.info().project.metadata.runtimeDevice;
    await check("device", { id: `device:${device}:${route}`, kind: "device_route", target: route }, async () => {
      const url = await resolve(page, route);
      const summary = assertHealthy(await visit(page, url), BACKED.has(route));
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${url}`).toBeLessThanOrEqual(0);
      const { width, height } = page.viewportSize();
      return `${url} at ${width}x${height}: ${summary}`;
    });
  });
}

test("identity intake item", async ({ page }) => {
  desktopOnly();
  await check(
    "identity",
    { id: "identity:pipeline-item", kind: "identity_round_trip", target: "/pipeline/:itemId" },
    async () => {
      const origin = backendOrigin();
      const isPath = (pathname) => (response) => {
        const target = new URL(response.url());
        return target.origin === origin && target.pathname === pathname && response.ok();
      };
      const list = page.waitForResponse(isPath("/items"));
      await page.goto("/pipeline", { waitUntil: "networkidle" });
      const items = await (await list).json();
      expect(items.length, "GET /items returned no items").toBeGreaterThan(0);
      const itemId = items[0].item_id;
      const link = page.locator(`a[href="/pipeline/${encodeURIComponent(itemId)}"]`);
      await expect(link, `no link to item ${itemId} on /pipeline`).toBeVisible();
      const detail = page.waitForResponse(isPath(`/items/${itemId}`));
      await link.click();
      const record = await (await detail).json();
      expect(record.item_id, "GET /items/{id} returned another item").toBe(itemId);
      const urlId = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());
      expect(urlId, "the URL names another item").toBe(itemId);
      await expect(page.getByText(itemId, { exact: true }), "the page does not show the id").toBeVisible();
      return `item_id ${itemId}: list, link, URL, page and GET /items/{id} agree`;
    },
  );
});
