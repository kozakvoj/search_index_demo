import * as React from "react";
import { cn } from "@/lib/utils";

type Status = "idle" | "running" | "paused" | "done";
type Step =
  | { type: "row"; pageIndex: number }
  | { type: "keyword"; pageIndex: number; keywordIndex: number };

type IndexEntry = { id: string; page: string; keywords: string[] };

export function InvertedIndexDemo({
  entries,
  onIndexChange,
  onPagesChange,
  persistedIndex,
  persistedSignature,
  onSignatureChange,
  lastUpdatedAt,
  onLastUpdatedAtChange,
}: {
  entries: IndexEntry[];
  onIndexChange: (indexMap: Record<string, string[]>) => void;
  onPagesChange: (pages: string[]) => void;
  persistedIndex: Record<string, string[]>;
  persistedSignature: string;
  onSignatureChange: (signature: string) => void;
  lastUpdatedAt: number | null;
  onLastUpdatedAtChange: (timestamp: number) => void;
}) {
  const data = entries;
  const [status, setStatus] = React.useState<Status>("idle");
  const [speed, setSpeed] = React.useState(1);
  const [visibleRows, setVisibleRows] = React.useState(0);
  const [active, setActive] = React.useState<{
    pageIndex: number;
    keywordIndex: number;
  } | null>(null);
  const [indexMap, setIndexMap] = React.useState<Record<string, string[]>>({});
  const [highlight, setHighlight] = React.useState<{
    keyword: string;
    pageId: string;
  } | null>(null);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [builtSignature, setBuiltSignature] = React.useState("");

  const steps = React.useMemo<Step[]>(() => {
    const next: Step[] = [];
    data.forEach((entry, pageIndex) => {
      next.push({ type: "row", pageIndex });
      entry.keywords.forEach((_, keywordIndex) => {
        next.push({ type: "keyword", pageIndex, keywordIndex });
      });
    });
    return next;
  }, [data]);

  const dataSignature = React.useMemo(() => {
    return data
      .map((entry) => `${entry.id}:${entry.keywords.join(",")}`)
      .join("|");
  }, [data]);

  const resetRunState = React.useCallback(() => {
    setStatus("idle");
    setVisibleRows(0);
    setActive(null);
    setHighlight(null);
    setStepIndex(0);
  }, []);

  const reset = React.useCallback(() => {
    resetRunState();
    setIndexMap({});
  }, [resetRunState]);

  React.useEffect(() => {
    resetRunState();
  }, [dataSignature, resetRunState]);

  React.useEffect(() => {
    if (status !== "idle" && status !== "done") return;
    if (Object.keys(persistedIndex).length === 0) return;
    setIndexMap(persistedIndex);
    if (persistedSignature) {
      setBuiltSignature(persistedSignature);
    }
  }, [status, persistedSignature, persistedIndex]);

  React.useEffect(() => {
    onIndexChange(indexMap);
    const pages = Array.from(new Set(Object.values(indexMap).flat()));
    onPagesChange(pages);
  }, [indexMap, onIndexChange, onPagesChange]);

  React.useEffect(() => {
    if (status !== "running") return;
    if (stepIndex >= steps.length) {
      setStatus("done");
      setActive(null);
      setBuiltSignature(dataSignature);
      onSignatureChange(dataSignature);
      onLastUpdatedAtChange(Date.now());
      return;
    }

    const step = steps[stepIndex];
    const delay = step.type === "row" ? 600 : 350;
    const timeout = window.setTimeout(() => {
      if (step.type === "row") {
        setVisibleRows((prev) => Math.max(prev, step.pageIndex + 1));
        setActive(null);
      } else {
        const entry = data[step.pageIndex];
        const keyword = entry.keywords[step.keywordIndex];
        setActive({ pageIndex: step.pageIndex, keywordIndex: step.keywordIndex });
        setIndexMap((prev) => {
          const next = { ...prev };
          const list = next[keyword] ? [...next[keyword]] : [];
          if (!list.includes(entry.id)) {
            list.push(entry.id);
          }
          next[keyword] = list;
          return next;
        });
        setHighlight({ keyword, pageId: entry.id });
      }
      setStepIndex((prev) => prev + 1);
    }, delay / speed);

    return () => window.clearTimeout(timeout);
  }, [
    status,
    stepIndex,
    steps,
    data,
    speed,
    dataSignature,
    onSignatureChange,
    onLastUpdatedAtChange,
  ]);

  React.useEffect(() => {
    if (!highlight) return;
    const timeout = window.setTimeout(() => setHighlight(null), 380 / speed);
    return () => window.clearTimeout(timeout);
  }, [highlight, speed]);

  const sortedKeywords = React.useMemo(() => {
    return Object.keys(indexMap).sort((a, b) => a.localeCompare(b));
  }, [indexMap]);

  const pageLookup = React.useMemo(() => {
    return Object.fromEntries(data.map((entry) => [entry.id, entry.page]));
  }, [data]);

  const indexedPageCount = React.useMemo(() => {
    return new Set(Object.values(indexMap).flat()).size;
  }, [indexMap]);

  const formattedLastUpdated = React.useMemo(() => {
    if (!lastUpdatedAt) return "—";
    return new Date(lastUpdatedAt).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }, [lastUpdatedAt]);

  const displayRows = data.length;

  const handleStart = () => {
    if (data.length === 0) {
      return;
    }
    if (status === "paused") {
      setStatus("running");
      return;
    }
    setActive(null);
    setHighlight(null);
    setIndexMap({});
    setStepIndex(0);
    setStatus("running");
  };

  const isIndexFresh =
    dataSignature.length > 0 && builtSignature === dataSignature;

  return (
    <div className="rounded-[28px] border-2 border-[#d6c9b5] bg-[#fffaf1] p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent3">
            Inverted index builder
          </p>
          <h2 className="text-2xl font-semibold text-ink">
            Build an index step by step
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink">
            <span className="rounded-full border border-[#d6c9b5] bg-white px-3 py-1">
              Indexed pages: {indexedPageCount}
            </span>
            <span className="rounded-full border border-[#d6c9b5] bg-white px-3 py-1">
              Last updated: {formattedLastUpdated}
            </span>
          </div>
        </div>
      </div>

      {!isIndexFresh && data.length > 0 && (
        <div className="mb-6 rounded-2xl border border-[#e2552e] bg-[#fff0ec] p-4 text-sm text-[#7a2417]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>Index is not up to date. New visits were added.</span>
            <button
              type="button"
              onClick={handleStart}
              className="rounded-full border-2 border-[#7a2417] bg-[#7a2417] px-4 py-2 text-xs font-semibold text-white"
            >
              Update index
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr,1fr]">
        <div className="rounded-2xl border-2 border-[#d6c9b5] bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-ink">
            Page / Keywords
          </h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="pb-2">Page</th>
                <th className="pb-2">Keywords</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, displayRows).map((entry, pageIndex) => (
                <tr key={entry.page} className="border-t border-[#efe4d2]">
                  <td className="py-3 font-semibold text-ink">{entry.page}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      {entry.keywords.map((keyword, keywordIndex) => {
                        const isActive =
                          active?.pageIndex === pageIndex &&
                          active.keywordIndex === keywordIndex;
                        return (
                          <span
                            key={keyword}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                              isActive
                                ? "border-accent3 bg-accent3/15 text-ink"
                                : "border-[#d6c9b5] bg-[#fff7ea] text-[#635c51]"
                            )}
                          >
                            {keyword}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={2}
                    className="py-6 text-center text-sm text-[#9a8e7b]"
                  >
                    Visit a page in Crawl to populate the index.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border-2 border-[#d6c9b5] bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-ink">
            Index (keyword -&gt; pages)
          </h3>
          {sortedKeywords.length === 0 ? (
            <p className="text-sm text-[#9a8e7b]">The index will appear here.</p>
          ) : (
            <div className="space-y-3 text-sm">
              {sortedKeywords.map((keyword) => (
                <div key={keyword} className="flex flex-col gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent3">
                    {keyword}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {indexMap[keyword].map((pageId) => {
                      const isHighlight =
                        highlight?.keyword === keyword &&
                        highlight.pageId === pageId;
                      return (
                        <span
                          key={`${keyword}-${pageId}`}
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                            isHighlight
                              ? "border-accent bg-accent/15 text-ink"
                              : "border-[#d6c9b5] bg-[#f8f1e7] text-[#635c51]"
                          )}
                        >
                          {pageLookup[pageId] ?? pageId}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
