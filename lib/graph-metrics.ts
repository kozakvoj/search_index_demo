import type { LinkEdge } from "@/lib/types";

export function computeInboundCounts(edges: LinkEdge[]) {
  const counts: Record<string, number> = {};
  edges.forEach((edge) => {
    counts[edge.to] = (counts[edge.to] ?? 0) + 1;
  });
  return counts;
}
