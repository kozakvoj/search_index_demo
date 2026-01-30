"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppHeader } from "@/components/sections/app-header";
import { CrawlTab } from "@/components/sections/crawl-tab";
import { IndexTab } from "@/components/sections/index-tab";
import { SearchTab } from "@/components/sections/search-tab";
import { PagePreviewModal } from "@/components/graph/page-preview-modal";
import { useCrawlerState } from "@/hooks/use-crawler-state";
import { useGraphModel } from "@/hooks/use-graph-model";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const allowedTabs = React.useMemo(() => new Set(["browse", "index", "search"]), []);
  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = React.useState(
    initialTab && allowedTabs.has(initialTab) ? initialTab : "browse"
  );
  const [layoutSeed, setLayoutSeed] = React.useState(0);

  React.useEffect(() => {
    const tab = searchParams.get("tab");
    if (!tab) return;
    if (!allowedTabs.has(tab)) return;
    setActiveTab(tab);
  }, [searchParams, allowedTabs]);
  const {
    toVisit,
    visited,
    current,
    keywordsLog,
    edges,
    hasStarted,
    phase,
    previewId,
    lastCrawledAt,
    builtIndex,
    indexedPages,
    builtIndexSignature,
    lastIndexUpdatedAt,
    hasHydrated,
    resetToken,
    computedIds,
    indexEntries,
    isToVisit,
    isVisited,
    setPreviewId,
    setPhase,
    setLastCrawledAt,
    setBuiltIndex,
    setIndexedPages,
    setBuiltIndexSignature,
    setLastIndexUpdatedAt,
    handleVisit,
    resetAll,
    startCrawl,
  } = useCrawlerState();

  const handleNodePreview = React.useCallback(
    (id: string) => {
      setLastCrawledAt((prev) => ({ ...prev, [id]: Date.now() }));
      setPreviewId(id);
    },
    [setLastCrawledAt, setPreviewId]
  );

  const { flowNodes, flowEdges, layoutVersion } = useGraphModel({
    computedIds,
    edges,
    current,
    isToVisit,
    isVisited,
    layoutSeed,
  });
  const indexDataSignature = React.useMemo(() => {
    return indexEntries
      .map((entry) => `${entry.id}:${entry.keywords.join(",")}`)
      .join("|");
  }, [indexEntries]);
  const isIndexStale =
    indexEntries.length > 0 && builtIndexSignature !== indexDataSignature;

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <AppHeader onStartOver={resetAll} />

        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            const next = allowedTabs.has(value) ? value : "browse";
            setActiveTab(next);
            router.replace(`?tab=${next}`, { scroll: false });
          }}
        >
          <TabsList className="flex w-full justify-start gap-3">
            <TabsTrigger value="browse">Crawl</TabsTrigger>
            <TabsTrigger
              value="index"
              className="hover:-translate-y-0.5 hover:bg-accent/15 hover:text-ink hover:shadow-[0_10px_20px_-12px_rgba(61,47,33,0.6)]"
            >
              <span className="flex items-center gap-2">
                Index
                {isIndexStale && (
                  <span className="rounded-full border border-[#e2552e] bg-[#fff0ec] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a2417]">
                    Index is stale
                  </span>
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="search"
              className="hover:-translate-y-0.5 hover:bg-accent/15 hover:text-ink hover:shadow-[0_10px_20px_-12px_rgba(61,47,33,0.6)]"
            >
              Search
            </TabsTrigger>
          </TabsList>

          <TabsContent value="browse" forceMount>
            <CrawlTab
              nodes={flowNodes}
              edges={flowEdges}
              layoutVersion={layoutVersion}
              hasStarted={hasStarted}
              hasHydrated={hasHydrated}
              toVisit={toVisit}
              visited={visited}
              keywordsLog={keywordsLog}
              computedIds={computedIds}
              linkEdges={edges}
              current={current}
              resetToken={resetToken}
              lastCrawledAt={lastCrawledAt}
              onRedraw={() => setLayoutSeed((prev) => prev + 1)}
              onVisitFromList={handleNodePreview}
              onStart={startCrawl}
              onNodeClick={handleNodePreview}
            />
          </TabsContent>

          <TabsContent value="index" forceMount>
            <IndexTab
              entries={indexEntries}
              onIndexChange={setBuiltIndex}
              onPagesChange={setIndexedPages}
              persistedIndex={builtIndex}
              persistedSignature={builtIndexSignature}
              onSignatureChange={setBuiltIndexSignature}
              lastUpdatedAt={lastIndexUpdatedAt}
              onLastUpdatedAtChange={setLastIndexUpdatedAt}
            />
          </TabsContent>

          <TabsContent value="search">
            <SearchTab
              indexMap={builtIndex}
              indexedPages={indexedPages}
              linkEdges={edges}
            />
          </TabsContent>
        </Tabs>
      </div>

      {previewId && (
        <PagePreviewModal
          previewId={previewId}
          isToVisit={isToVisit}
          linkEdges={edges}
          onClose={() => setPreviewId(null)}
          onFollowLinks={(id) => {
            setPreviewId(null);
            if (phase === "started") {
              setPhase("crawling");
            }
            handleVisit(id);
          }}
        />
      )}

      <footer className="mt-10 text-center text-xs text-[#7b6f60]">
        <div>BASIS Prague · Computer Science A</div>
        <div>Search engines: crawling, indexing, ranking</div>
      </footer>
    </main>
  );
}
