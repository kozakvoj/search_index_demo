import * as React from "react";
import type { LinkEdge } from "@/lib/types";
import { SearchPanel } from "@/components/sections/search-panel";
import { ScoreKeyPanel } from "@/components/sections/score-key-panel";

export function SearchTab({
  indexMap,
  indexedPages,
  linkEdges,
}: {
  indexMap: Record<string, string[]>;
  indexedPages: string[];
  linkEdges: LinkEdge[];
}) {
  const [weights, setWeights] = React.useState({
    keyword: 10,
    popularity: 2,
    inbound: 3,
    trustedBonus: 5,
    trustedEnabled: true,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <SearchPanel
        indexMap={indexMap}
        indexedPages={indexedPages}
        linkEdges={linkEdges}
        weights={weights}
      />
      <ScoreKeyPanel weights={weights} onChange={setWeights} />
    </div>
  );
}
