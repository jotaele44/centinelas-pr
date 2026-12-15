import React, { useEffect, useState } from "react";
import { FileSearch } from "lucide-react";
import { getWaterDisruptionCandidates, getWaterDisruptionEvidence } from "@/api/pipelineClient";
import { isWebUrl, latestCandidates, toFederationProvenance } from "@/lib/provenance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LIMIT = 25;

function shortHash(value) {
  return value ? `${value.slice(0, 12)}…` : "—";
}

// Shows where each shadow-mode candidate came from, in the federation provenance
// vocabulary (see lib/provenance.js for the field mapping).
export default function WaterProvenance() {
  const [state, setState] = useState({ loading: true, rows: null, total: 0 });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const payload = await getWaterDisruptionCandidates();
      if (!payload) {
        if (!cancelled) setState({ loading: false, rows: null, total: 0 });
        return;
      }
      const candidates = latestCandidates(payload.items, LIMIT);
      const ids = [...new Set(candidates.flatMap((candidate) => candidate.evidence_ids || []))];
      const evidence = await Promise.all(ids.map((id) => getWaterDisruptionEvidence(id)));
      const evidenceById = Object.fromEntries(ids.map((id, index) => [id, evidence[index]]));
      if (!cancelled) {
        setState({
          loading: false,
          rows: candidates.map((candidate) => ({
            candidate,
            provenance: toFederationProvenance(candidate, evidenceById),
          })),
          total: Number(payload.total) || candidates.length,
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileSearch className="h-4 w-4" aria-hidden="true" />
          Candidate provenance
        </CardTitle>
      </CardHeader>
      <CardContent>
        {state.loading ? (
          <p role="status" className="text-sm text-muted-foreground">Loading candidate provenance…</p>
        ) : state.rows === null ? (
          <p role="status" className="text-sm text-muted-foreground">
            Candidate provenance could not be loaded from the backend.
          </p>
        ) : state.rows.length === 0 ? (
          <p role="status" className="text-sm text-muted-foreground">No candidates have been extracted yet.</p>
        ) : (
          <>
            <p className="mb-3 text-xs text-muted-foreground">
              Showing the {state.rows.length} most recent of {state.total} candidates.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-2 py-2">Candidate</th>
                    <th scope="col" className="px-2 py-2">Truth state</th>
                    <th scope="col" className="px-2 py-2">Review status</th>
                    <th scope="col" className="px-2 py-2">Evidence ID</th>
                    <th scope="col" className="px-2 py-2">Source ref</th>
                    <th scope="col" className="px-2 py-2">Source hash</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rows.map(({ candidate, provenance }) =>
                    (provenance.sources.length ? provenance.sources : [{ evidence_id: null, source_ref: null, source_hash: null }]).map(
                      (source, index) => (
                        <tr key={`${provenance.candidate_id}-${source.evidence_id ?? index}`} className="border-t border-border align-top">
                          <td className="px-2 py-2">
                            <span className="font-mono text-xs">{provenance.candidate_id}</span>
                            <span className="block text-xs text-muted-foreground">
                              {candidate.event_type}
                              {candidate.municipalities?.length ? ` · ${candidate.municipalities.join(", ")}` : ""}
                            </span>
                          </td>
                          <td className="px-2 py-2">{provenance.truth_state ?? "—"}</td>
                          <td className="px-2 py-2">{provenance.review_status ?? "—"}</td>
                          <td className="px-2 py-2 font-mono text-xs">{source.evidence_id ?? "—"}</td>
                          <td className="px-2 py-2 break-all text-xs">
                            {isWebUrl(source.source_ref) ? (
                              <a href={source.source_ref} target="_blank" rel="noreferrer noopener" className="text-primary underline">
                                {source.source_ref}
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            ) : (source.source_ref ?? "—")}
                          </td>
                          <td className="px-2 py-2 font-mono text-xs" title={source.source_hash ?? undefined}>
                            {shortHash(source.source_hash)}
                          </td>
                        </tr>
                      ),
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
