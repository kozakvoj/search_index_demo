import * as React from "react";

export function ScoreKeyPanel({
  weights,
  onChange,
}: {
  weights: {
    keyword: number;
    popularity: number;
    inbound: number;
    trustedBonus: number;
    trustedEnabled: boolean;
  };
  onChange: (next: {
    keyword: number;
    popularity: number;
    inbound: number;
    trustedBonus: number;
    trustedEnabled: boolean;
  }) => void;
}) {
  return (
    <div className="rounded-[24px] border-2 border-[#d6c9b5] bg-white/80 p-5 text-xs text-[#635c51]">
      <div className="font-semibold text-ink">Score key</div>
      <div className="mt-3 grid gap-3 text-xs">
        <label className="flex items-center justify-between gap-4">
          <span>Keywords x {weights.keyword}</span>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={weights.keyword}
            onChange={(event) =>
              onChange({ ...weights, keyword: Number(event.target.value) })
            }
            className="w-40 accent-ink"
          />
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>Popularity x {weights.popularity}</span>
          <input
            type="range"
            min="0"
            max="5"
            step="1"
            value={weights.popularity}
            onChange={(event) =>
              onChange({ ...weights, popularity: Number(event.target.value) })
            }
            className="w-40 accent-ink"
          />
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>Inbound x {weights.inbound}</span>
          <input
            type="range"
            min="0"
            max="5"
            step="1"
            value={weights.inbound}
            onChange={(event) =>
              onChange({ ...weights, inbound: Number(event.target.value) })
            }
            className="w-40 accent-ink"
          />
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>Trusted bonus</span>
          <input
            type="checkbox"
            checked={weights.trustedEnabled}
            onChange={(event) =>
              onChange({ ...weights, trustedEnabled: event.target.checked })
            }
            className="h-4 w-4 accent-ink"
          />
        </label>
      </div>
      <div className="mt-3 text-[11px] text-[#7b6f60]">
        If a page has no matching keyword, it is excluded and other parameters
        are not applied.
      </div>
    </div>
  );
}
