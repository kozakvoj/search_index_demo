import * as React from "react";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";
import { computeInboundCounts } from "@/lib/graph-metrics";

export function PagePreviewModal({
  previewId,
  isToVisit,
  linkEdges,
  onClose,
  onFollowLinks,
}: {
  previewId: string;
  isToVisit: (id: string) => boolean;
  linkEdges: LinkEdge[];
  onClose: () => void;
  onFollowLinks: (id: string) => void;
}) {
  const page = pageData[previewId];
  if (!page) return null;
  const inboundCounts = React.useMemo(
    () => computeInboundCounts(linkEdges),
    [linkEdges]
  );
  const inboundCount = inboundCounts[previewId] ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-6">
      <div className="w-full max-w-lg rounded-[24px] border-2 border-[#d6c9b5] bg-white p-6 shadow-float">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent3">
            Page preview
          </p>
          <h3 className="text-2xl font-semibold text-ink">{page.label}</h3>
        </div>
        <div className="mb-4">
          <h4 className="mb-2 text-sm font-semibold text-ink">Keywords</h4>
          <p className="text-sm text-[#635c51]">
            {page.keywords.join(", ")}
          </p>
        </div>
        <div className="mb-4 grid grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl border border-[#e4d8c4] bg-[#fff7ea] p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent3">
              Popularity
            </p>
            <p className="mt-2 text-lg font-semibold text-ink">
              {page.popularity}
            </p>
          </div>
          <div className="rounded-xl border border-[#e4d8c4] bg-[#fff7ea] p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent3">
              Inbound
            </p>
            <p className="mt-2 text-lg font-semibold text-ink">
              {inboundCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#e4d8c4] bg-[#fff7ea] p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent3">
              Trusted
            </p>
            <p className="mt-2 text-lg font-semibold text-ink">
              {page.trusted ? "yes" : "no"}
            </p>
          </div>
        </div>
        <div className="mb-6">
          <h4 className="mb-2 text-sm font-semibold text-ink">Links to</h4>
          {page.links.length === 0 ? (
            <p className="text-sm text-[#635c51]">No outgoing links.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {page.links.map((linkId) => (
                <li
                  key={linkId}
                  className="rounded-full border border-[#d6c9b5] bg-[#fff7ea] px-3 py-1 text-xs font-semibold text-ink"
                >
                  {pageData[linkId]?.label ?? linkId}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#d6c9b5] px-4 py-2 text-sm font-semibold text-ink"
          >
            Close
          </button>
          {isToVisit(previewId) && (
            <button
              type="button"
              onClick={() => onFollowLinks(previewId)}
              className="rounded-full border-2 border-ink bg-ink px-5 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-[2px]"
            >
              Save links
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
