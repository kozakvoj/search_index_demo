import * as React from "react";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";

type Phase = "intro" | "started" | "crawling";

const STORAGE_KEY = "crawlerState";

export function useCrawlerState() {
  const [toVisit, setToVisit] = React.useState<string[]>(["home"]);
  const [visited, setVisited] = React.useState<string[]>([]);
  const [visible, setVisible] = React.useState<string[]>(["home"]);
  const [current, setCurrent] = React.useState<string | null>(null);
  const [keywordsLog, setKeywordsLog] = React.useState<string[]>([]);
  const [edges, setEdges] = React.useState<LinkEdge[]>([]);
  const [hasStarted, setHasStarted] = React.useState(false);
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [previewId, setPreviewId] = React.useState<string | null>(null);
  const [lastCrawledAt, setLastCrawledAt] = React.useState<
    Record<string, number>
  >({});
  const [builtIndex, setBuiltIndex] = React.useState<Record<string, string[]>>(
    {}
  );
  const [indexedPages, setIndexedPages] = React.useState<string[]>([]);
  const [builtIndexSignature, setBuiltIndexSignature] = React.useState("");
  const [lastIndexUpdatedAt, setLastIndexUpdatedAt] = React.useState<
    number | null
  >(null);
  const [hasHydrated, setHasHydrated] = React.useState(false);
  const [resetToken, setResetToken] = React.useState(0);

  const isVisited = React.useCallback(
    (id: string) => visited.includes(id),
    [visited]
  );
  const isToVisit = React.useCallback(
    (id: string) => toVisit.includes(id),
    [toVisit]
  );

  const resetAll = React.useCallback(() => {
    setToVisit(["home"]);
    setVisited([]);
    setVisible(["home"]);
    setCurrent(null);
    setKeywordsLog([]);
    setEdges([]);
    setHasStarted(false);
    setPhase("intro");
    setPreviewId(null);
    setLastCrawledAt({});
    setBuiltIndex({});
    setIndexedPages([]);
    setBuiltIndexSignature("");
    setLastIndexUpdatedAt(null);
    setResetToken((prev) => prev + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  const handleVisit = React.useCallback(
    (id: string) => {
      if (!isToVisit(id)) return;

      setToVisit((prev) => prev.filter((item) => item !== id));
      setVisited((prev) => [...prev, id]);
      setCurrent(id);
      setKeywordsLog((prev) => [...prev, id]);
      setLastCrawledAt((prev) => ({ ...prev, [id]: Date.now() }));

      const newEdges = pageData[id].links.map((link) => ({
        from: id,
        to: link,
      }));
      setEdges((prev) => uniqueEdges([...prev, ...newEdges]));

      const newLinks = pageData[id].links.filter(
        (link) => !isVisited(link) && !isToVisit(link)
      );
      if (newLinks.length > 0) {
        setToVisit((prev) => [...prev, ...newLinks]);
        setVisible((prev) => [...prev, ...newLinks]);
      }
    },
    [isToVisit, isVisited]
  );

  const startCrawl = React.useCallback(() => {
    setHasStarted(true);
    setCurrent(null);
    setPreviewId(null);
    setPhase("started");
    setVisible((prev) => (prev.length === 1 && prev[0] === "home" ? prev : ["home"]));
    setEdges((prev) => (prev.length === 0 ? prev : []));
  }, []);

  const computedIds = React.useMemo(() => {
    return Array.from(new Set([...toVisit, ...visited]));
  }, [toVisit, visited]);

  const indexEntries = React.useMemo(() => {
    return keywordsLog.map((id) => ({
      id,
      page: pageData[id].label,
      keywords: pageData[id].keywords,
    }));
  }, [keywordsLog]);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setHasHydrated(true);
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed.toVisit) setToVisit(parsed.toVisit);
      if (parsed.visited) setVisited(parsed.visited);
      if (parsed.visible) setVisible(parsed.visible);
      if (parsed.current !== undefined) setCurrent(parsed.current);
      if (parsed.keywordsLog) setKeywordsLog(parsed.keywordsLog);
      if (parsed.edges) setEdges(parsed.edges);
      if (parsed.hasStarted !== undefined) setHasStarted(parsed.hasStarted);
      if (parsed.phase) setPhase(parsed.phase);
      if (parsed.previewId !== undefined) setPreviewId(parsed.previewId);
      if (parsed.lastCrawledAt) setLastCrawledAt(parsed.lastCrawledAt);
      if (parsed.builtIndex) setBuiltIndex(parsed.builtIndex);
      if (parsed.indexedPages) setIndexedPages(parsed.indexedPages);
      if (parsed.builtIndexSignature)
        setBuiltIndexSignature(parsed.builtIndexSignature);
      if (parsed.lastIndexUpdatedAt !== undefined) {
        setLastIndexUpdatedAt(parsed.lastIndexUpdatedAt);
      }
    } catch {}
    setHasHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hasHydrated) return;
    const state = {
      toVisit,
      visited,
      visible,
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
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [
    toVisit,
    visited,
    visible,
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
  ]);

  return {
    toVisit,
    visited,
    visible,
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
    isVisited,
    isToVisit,
    setPreviewId,
    setLastCrawledAt,
    setPhase,
    setBuiltIndex,
    setIndexedPages,
    setBuiltIndexSignature,
    setLastIndexUpdatedAt,
    handleVisit,
    resetAll,
    startCrawl,
  };
}

function uniqueEdges(edges: LinkEdge[]) {
  const seen = new Set<string>();
  return edges.filter((edge) => {
    const key = `${edge.from}-${edge.to}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
