import * as React from "react";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";
import { computeInboundCounts } from "@/lib/graph-metrics";

export function SearchPanel({
  indexMap,
  indexedPages,
  linkEdges,
  weights,
}: {
  indexMap: Record<string, string[]>;
  indexedPages: string[];
  linkEdges: LinkEdge[];
  weights: {
    keyword: number;
    popularity: number;
    inbound: number;
    trustedBonus: number;
    trustedEnabled: boolean;
  };
}) {
  const [query, setQuery] = React.useState("");
  const [showReasoning, setShowReasoning] = React.useState(false);
  const [showExcluded, setShowExcluded] = React.useState(false);
  const inboundCounts = React.useMemo(
    () => computeInboundCounts(linkEdges),
    [linkEdges]
  );
  const terms = React.useMemo(() => {
    return query
      .toLowerCase()
      .split(/[\s,]+/)
      .filter(Boolean);
  }, [query]);

  const results = React.useMemo(() => {
    if (terms.length === 0) return [];
    if (Object.keys(indexMap).length === 0) return [];

    const matchMap = new Map<string, Set<string>>();
    terms.forEach((term) => {
      const hits = indexMap[term] ?? [];
      hits.forEach((pageId) => {
        if (!matchMap.has(pageId)) {
          matchMap.set(pageId, new Set());
        }
        matchMap.get(pageId)?.add(term);
      });
    });

    return Array.from(matchMap.entries())
      .map(([id, matches]) => {
        if (!indexedPages.includes(id)) return null;
        const page = pageData[id];
        if (!page) return null;
        const keywordMatches = Array.from(matches);
        const keywordScore = keywordMatches.length * weights.keyword;
        const popularityScore = page.popularity * weights.popularity;
        const inboundCount = inboundCounts[id] ?? 0;
        const inboundScore = inboundCount * weights.inbound;
        const trustedScore =
          page.trusted && weights.trustedEnabled ? weights.trustedBonus : 0;
        const score =
          keywordScore + popularityScore + inboundScore + trustedScore;
        return {
          id,
          page,
          score,
          keywordMatches,
          inboundCount,
          breakdown: {
            keywordScore,
            popularityScore,
            inboundScore,
            trustedScore,
          },
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.score - a.score);
  }, [terms, indexMap, indexedPages, weights, inboundCounts]);

  const excluded = React.useMemo(() => {
    if (terms.length === 0) return [];
    return Object.entries(pageData)
      .map(([id, page]) => {
        const hasMatch = page.keywords.some((kw) =>
          terms.includes(kw.toLowerCase())
        );
        const inIndex = indexedPages.includes(id);
        if (hasMatch && inIndex) return null;
        const reason = !hasMatch
          ? "no matching keywords"
          : "not in built index yet";
        return { id, page, reason };
      })
      .filter(
        (item): item is NonNullable<typeof item> => item !== null
      );
  }, [terms, indexedPages]);

  return (
    <div className="rounded-[28px] border-2 border-[#d6c9b5] bg-[#fffaf1] p-6">
      <div className="mb-6 flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent3">
          Search
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search keywords (e.g. ranking, index)"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full max-w-xl rounded-full border-2 border-[#d6c9b5] bg-white px-4 py-2 text-sm font-semibold text-ink outline-none focus:border-ink"
          />
          <div className="rounded-full border border-[#d6c9b5] bg-white px-4 py-2 text-xs font-semibold text-ink">
            {results.length} results
          </div>
          <label className="flex items-center gap-2 rounded-full border border-[#d6c9b5] bg-white px-4 py-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={showReasoning}
              onChange={(event) => setShowReasoning(event.target.checked)}
              className="h-4 w-4 accent-ink"
            />
            Show score reasoning
          </label>
          <label className="flex items-center gap-2 rounded-full border border-[#d6c9b5] bg-white px-4 py-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={showExcluded}
              onChange={(event) => setShowExcluded(event.target.checked)}
              className="h-4 w-4 accent-ink"
            />
            Show excluded pages
          </label>
        </div>
      </div>

      <div className="space-y-4">
        {terms.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d6c9b5] bg-white/70 p-6 text-sm text-[#9a8e7b]">
            Enter one or more keywords to see matching pages.
          </div>
        )}

        {terms.length > 0 && Object.keys(indexMap).length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d6c9b5] bg-white/70 p-6 text-sm text-[#9a8e7b]">
            Build the index in the Index tab first.
          </div>
        )}

        {terms.length > 0 &&
          Object.keys(indexMap).length > 0 &&
          results.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#d6c9b5] bg-white/70 p-6 text-sm text-[#9a8e7b]">
              No pages match those keywords.
            </div>
          )}

        {results.map((result) => (
          <div
            key={result.id}
            className="rounded-2xl border-2 border-[#d6c9b5] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent3">
                  {result.page.trusted ? "Trusted" : "Untrusted"}
                </p>
                <h3 className="text-xl font-semibold text-ink">
                  {result.page.label}
                </h3>
              </div>
              <div className="rounded-full border border-[#d6c9b5] bg-[#fff7ea] px-3 py-1 text-xs font-semibold text-ink">
                Score {result.score}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {result.keywordMatches.map((kw) => (
                <span
                  key={`${result.id}-${kw}`}
                  className="rounded-full border border-accent bg-accent/10 px-3 py-1 text-xs font-semibold text-ink"
                >
                  {kw}
                </span>
              ))}
            </div>
            <div className="mt-3 text-xs text-[#635c51]">
              Popularity {result.page.popularity} · Inbound{" "}
              {result.inboundCount} · Keywords{" "}
              {result.page.keywords.join(", ")}
            </div>
            {showReasoning && (
              <div className="mt-3 rounded-xl border border-[#e4d8c4] bg-[#fff7ea] p-3 text-xs text-[#635c51]">
                <div className="font-semibold text-ink">Score reasoning</div>
                <div className="mt-2 space-y-1">
                  <div>
                    Keywords: {result.keywordMatches.length} matches x{" "}
                    {weights.keyword} ={" "}
                    {result.breakdown.keywordScore}
                  </div>
                  <div>
                    Popularity: {result.page.popularity} x{" "}
                    {weights.popularity} ={" "}
                    {result.breakdown.popularityScore}
                  </div>
                  <div>
                    Inbound: {result.inboundCount} x {weights.inbound} ={" "}
                    {result.breakdown.inboundScore}
                  </div>
                  <div>
                    Trusted:{" "}
                    {result.page.trusted && weights.trustedEnabled
                      ? `+${weights.trustedBonus}`
                      : "0"}{" "}
                    ->{" "}
                    {result.breakdown.trustedScore}
                  </div>
                  <div className="mt-2 font-semibold text-ink">
                    Total: {result.score}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showExcluded && terms.length > 0 && excluded.length > 0 && (
        <div className="mt-6 rounded-2xl border border-[#d6c9b5] bg-white/80 p-4 text-xs text-[#635c51]">
          <div className="mb-2 font-semibold text-ink">Excluded pages</div>
          <div className="space-y-2">
            {excluded.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-[#efe4d2] pt-2"
              >
                <span className="font-semibold text-ink">{item.page.label}</span>
                <span className="rounded-full border border-[#d6c9b5] bg-[#fff7ea] px-3 py-1 text-[11px] font-semibold">
                  {item.reason}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
