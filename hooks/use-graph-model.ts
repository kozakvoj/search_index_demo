import * as React from "react";
import { applyForceLayout, buildGraphSignature, buildLayoutVersion, layoutGraph } from "@/lib/graph-layout";
import type { LinkEdge } from "@/lib/types";

export function useGraphModel({
  computedIds,
  edges,
  current,
  isToVisit,
  isVisited,
}: {
  computedIds: string[];
  edges: LinkEdge[];
  current: string | null;
  isToVisit: (id: string) => boolean;
  isVisited: (id: string) => boolean;
}) {
  const layoutCacheRef = React.useRef<{
    signature: string;
    layout: Map<string, { x: number; y: number }>;
  }>({ signature: "", layout: new Map() });

  return React.useMemo(() => {
    const signature = buildGraphSignature(computedIds, edges);
    let layout = layoutCacheRef.current.layout;
    if (layoutCacheRef.current.signature !== signature) {
      layout = applyForceLayout(computedIds, edges);
      layoutCacheRef.current = { signature, layout };
    }
    const layoutVersion = buildLayoutVersion(layout, computedIds, edges);
    return layoutGraph({
      visible: computedIds,
      edges,
      current,
      isToVisit,
      isVisited,
      layout,
      layoutVersion,
    });
  }, [computedIds, edges, current, isToVisit, isVisited]);
}
