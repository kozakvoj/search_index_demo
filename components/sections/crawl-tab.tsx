import * as React from "react";
import { ReactFlowProvider, type Edge, type Node } from "reactflow";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";
import { GraphView } from "@/components/graph/graph-view";
import { computeInboundCounts } from "@/lib/graph-metrics";

type CrawlTabProps = {
  nodes: Node[];
  edges: Edge[];
  layoutVersion: string;
  hasStarted: boolean;
  hasHydrated: boolean;
  toVisit: string[];
  visited: string[];
  keywordsLog: string[];
  computedIds: string[];
  linkEdges: LinkEdge[];
  current: string | null;
  resetToken: number;
  lastCrawledAt: Record<string, number>;
  onVisitFromList: (id: string) => void;
  onRedraw: () => void;
  onStart: () => void;
  onNodeClick: (id: string) => void;
};

export function CrawlTab({
  nodes,
  edges,
  layoutVersion,
  hasStarted,
  hasHydrated,
  toVisit,
  visited,
  keywordsLog,
  computedIds,
  linkEdges,
  current,
  resetToken,
  lastCrawledAt,
  onVisitFromList,
  onRedraw,
  onStart,
  onNodeClick,
}: CrawlTabProps) {
  const inboundCounts = React.useMemo(
    () => computeInboundCounts(linkEdges),
    [linkEdges]
  );
  const formatLastCrawled = React.useCallback((id: string) => {
    const ts = lastCrawledAt[id];
    if (!ts) return "—";
    return new Date(ts).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }, [lastCrawledAt]);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative h-[520px] rounded-[28px] border-2 border-[#d6c9b5] bg-[#fffaf1] p-4">
        <div className="absolute inset-0 rounded-[26px] radial-bg" />
        <div className="absolute right-4 top-4 z-20">
          <button
            type="button"
            onClick={onRedraw}
            className="hidden rounded-full border-2 border-ink bg-white px-4 py-2 text-xs font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            Redraw
          </button>
        </div>
        <div className="relative z-10 h-full w-full">
          <ReactFlowProvider>
            <GraphView
              nodes={nodes}
              edges={edges}
              layoutVersion={layoutVersion}
              hasStarted={hasStarted}
              hasHydrated={hasHydrated}
              computedIds={computedIds}
              linkEdges={linkEdges}
              toVisit={toVisit}
              visited={visited}
              current={current}
              resetToken={resetToken}
              onStart={onStart}
              onNodeClick={onNodeClick}
            />
          </ReactFlowProvider>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr,3fr]">
        <div className="rounded-2xl border-2 border-[#d6c9b5] bg-clay p-4">
          <h2 className="mb-3 text-lg font-semibold">To Visit</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="pb-2">Page</th>
              </tr>
            </thead>
            <tbody>
              {toVisit.map((id) => (
                <tr key={id} className="border-t border-[#d6c9b5]">
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => onVisitFromList(id)}
                      className="cursor-pointer font-semibold text-ink underline-offset-4 transition-colors hover:text-accent3 hover:underline"
                    >
                      {pageData[id].label}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border-2 border-[#d6c9b5] bg-clay p-4">
          <h2 className="mb-3 text-lg font-semibold">Visited</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="pb-2">Page</th>
                <th className="pb-2">Keywords</th>
                <th className="pb-2">Popularity</th>
                <th className="pb-2">Inbound</th>
                <th className="pb-2">Trusted</th>
                <th className="pb-2">Last crawled</th>
              </tr>
            </thead>
            <tbody>
              {keywordsLog.map((id) => (
                <tr key={id} className="border-t border-[#d6c9b5]">
                  <td className="py-2">{pageData[id].label}</td>
                  <td className="py-2">{pageData[id].keywords.join(", ")}</td>
                  <td className="py-2">{pageData[id].popularity}</td>
                  <td className="py-2">{inboundCounts[id] ?? 0}</td>
                  <td className="py-2">
                    {pageData[id].trusted ? "yes" : "no"}
                  </td>
                  <td className="py-2">{formatLastCrawled(id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
