// REST client for the centinelas-pr universal intake FastAPI backend.
//
// Backend: server/backend/main.py
//   uvicorn server.backend.main:app --reload --port 8000  (from repo root)
//
// This is a SEPARATE client from appClient.js: the legislative pages use
// appClient (localStorage-backed, 21 civic entities); the universal 6-domain
// pipeline pages use this one (HTTP → FastAPI). The two data layers are
// intentionally independent.

export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

async function getJSON(path, fallback = null) {
  try {
    const res = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return fallback;
    return await res.json();
  } catch (_error) {
    return fallback;
  }
}

async function postJSON(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(payload.detail || `Request failed (${res.status})`);
  return payload;
}

const qs = (params = {}) => {
  const pairs = Object.entries(params).filter(([, v]) => v != null && v !== "");
  return pairs.length ? "?" + new URLSearchParams(pairs).toString() : "";
};

export const getHealth = () => getJSON("/health", { status: "down", counts: {} });
export const getItems = (filters = {}) => getJSON(`/items${qs(filters)}`, []);
export const getItem = (itemId) => getJSON(`/items/${encodeURIComponent(itemId)}`, null);
export const getQueue = () => getJSON("/queue", []);
export const getSources = () => getJSON("/sources", []);
export const getStatus = () => getJSON("/status", {});
export const getHandoffs = () => getJSON("/handoffs", []);
export const getWaterDisruptionConsole = async () => {
  const url = `${API_BASE}/water-disruption/console`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const contentType = response.headers.get("content-type") || "";
    return {
      available: response.ok && contentType.toLowerCase().includes("text/html"),
      url,
    };
  } catch (_error) {
    return { available: false, url };
  }
};
export const getWaterDisruptionCandidates = () => getJSON("/water-disruption/candidates", null);
export const getWaterDisruptionEvidence = (evidenceId) =>
  getJSON(`/water-disruption/evidence/${encodeURIComponent(evidenceId)}`, null);
export const createHandoff = (itemId, targets, options = {}) =>
  postJSON(`/handoffs/${encodeURIComponent(itemId)}`, {
    targets,
    dry_run: Boolean(options.dryRun),
  });
