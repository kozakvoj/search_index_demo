import * as React from "react";
import { InvertedIndexDemo } from "@/components/sections/inverted-index-demo";

type IndexEntry = { id: string; page: string; keywords: string[] };

export function IndexTab({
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
  return (
    <InvertedIndexDemo
      entries={entries}
      onIndexChange={onIndexChange}
      onPagesChange={onPagesChange}
      persistedIndex={persistedIndex}
      persistedSignature={persistedSignature}
      onSignatureChange={onSignatureChange}
      lastUpdatedAt={lastUpdatedAt}
      onLastUpdatedAtChange={onLastUpdatedAtChange}
    />
  );
}
