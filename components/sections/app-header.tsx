import * as React from "react";
import { cn } from "@/lib/utils";

export function AppHeader({ onStartOver }: { onStartOver: () => void }) {
  return (
    <header className="flex flex-col gap-6 rounded-[28px] border-2 border-[#d6c9b5] bg-gradient-to-br from-[#fff6e0] via-[#fffaf2] to-[#ffe5cc] p-6 shadow-float">
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-6">
          <svg
            preserveAspectRatio="xMidYMid meet"
            viewBox="20.1 19.83 90.97 39.68"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="basis prague school"
            className="h-10 w-auto text-[#3b332a]"
            fill="currentColor"
          >
            <g>
              <path d="M39.94 57.65c-9.91 0-17.98-8.06-17.98-17.98 0-9.91 8.06-17.98 17.98-17.98s17.98 8.06 17.98 17.98-8.07 17.98-17.98 17.98m0-37.82c-10.94 0-19.84 8.9-19.84 19.84S29 59.51 39.94 59.51s19.84-8.9 19.84-19.84c0-10.93-8.9-19.84-19.84-19.84"></path>
              <path d="M48.72 44.29c-.83 0-1.51.68-1.51 1.51 0 .84.68 1.51 1.51 1.51s1.51-.68 1.51-1.51-.68-1.51-1.51-1.51"></path>
              <path d="M43.28 42.68c0 1.45-1.15 2.28-3.16 2.28h-4.7V33.9h4.1c1.81 0 2.89.8 2.89 2.13v.04c0 1.44-1.13 2.26-3.09 2.26h-1.5v2.06h2.1c2.17 0 3.36.8 3.36 2.24v.05zm-.53-3.44-.3-.1.28-.14c1.46-.76 2.17-1.86 2.17-3.38v-.04c0-1-.33-1.82-1.01-2.5-.88-.88-2.27-1.35-4.01-1.35h-6.9v15.41h7.12c3.55 0 5.67-1.56 5.67-4.17v-.04c0-1.84-.93-2.97-3.02-3.69"></path>
              <path d="M95.49 37.81c1.37 0 2.36-.77 2.36-1.95v-.02c0-1.06-.71-1.62-2.25-1.95-1.52-.33-1.88-.69-1.88-1.34v-.02c0-.62.57-1.12 1.47-1.12.71 0 1.35.23 1.99.75l.45-.6c-.7-.56-1.42-.85-2.43-.85-1.31 0-2.27.8-2.27 1.88v.02c0 1.14.73 1.65 2.32 1.99 1.45.31 1.8.67 1.8 1.31v.02c0 .68-.61 1.17-1.54 1.17-.96 0-1.65-.33-2.37-.98l-.48.57c.83.75 1.73 1.12 2.83 1.12m-5.67-.1h.78V30.8h-.78v6.91zm-4.61.1c1.37 0 2.36-.77 2.36-1.95v-.02c0-1.06-.71-1.62-2.25-1.95-1.52-.33-1.88-.69-1.88-1.34v-.02c0-.62.57-1.12 1.47-1.12.71 0 1.35.23 1.99.75l.45-.6c-.7-.56-1.42-.85-2.43-.85-1.31 0-2.27.8-2.27 1.88v.02c0 1.14.73 1.65 2.32 1.99 1.45.31 1.8.67 1.8 1.31v.02c0 .68-.61 1.17-1.54 1.17-.96 0-1.65-.33-2.37-.98l-.48.57c.84.75 1.74 1.12 2.83 1.12m-9.01-2.64 1.58-3.51 1.57 3.51H76.2zm-1.92 2.54h.8l.82-1.83h3.76l.81 1.83h.84l-3.15-6.96h-.73l-3.15 6.96zm-1.93-1.96v.02c0 .77-.65 1.23-1.7 1.23h-2.32v-2.44h2.18c1.21.01 1.84.44 1.84 1.19m-.38-3.11c0 .81-.65 1.23-1.59 1.23h-2.04V31.5h2.1c.99 0 1.53.44 1.53 1.13v.01zm-4.41 5.07h3.07c1.51 0 2.51-.7 2.51-1.88v-.03c0-.95-.66-1.42-1.48-1.67.54-.24 1.09-.7 1.09-1.6v-.02c0-.44-.16-.81-.44-1.11-.39-.38-1.02-.61-1.81-.61h-2.94v6.92z"></path>
              <path d="M106.03 48.54h5.04v-.71h-4.26v-2.42h3.77v-.71h-3.77v-2.36h4.21v-.71h-4.99v6.91zm-5.09.1c1.73 0 2.88-1.04 2.88-3.06v-3.96h-.78v4.02c0 1.51-.81 2.28-2.08 2.28-1.31 0-2.11-.84-2.11-2.33v-3.97h-.78v4.02c0 1.96 1.16 3 2.87 3m-7.75.01c1.16 0 2.13-.48 2.77-1.06v-2.75h-2.85v.7h2.1v1.72c-.47.38-1.2.69-1.99.69-1.68 0-2.73-1.22-2.73-2.87v-.02c0-1.54 1.1-2.83 2.63-2.83.98 0 1.57.33 2.1.79l.5-.59c-.69-.58-1.41-.92-2.58-.92-2.07 0-3.46 1.68-3.46 3.57v.02c0 1.98 1.34 3.55 3.51 3.55M83.71 46l1.58-3.51L86.86 46h-3.15zm-1.92 2.54h.8l.82-1.83h3.76l.81 1.83h.84l-3.15-6.96h-.73l-3.15 6.96zm-6.16-3.39v-2.8h2.13c1.12 0 1.77.51 1.77 1.36v.02c0 .89-.74 1.42-1.78 1.42h-2.12zm-.78 3.39h.78v-2.68h1.97l2 2.68h.96l-2.12-2.82c1.09-.2 1.87-.87 1.87-2.01v-.02c0-.54-.2-1.03-.53-1.36-.43-.43-1.11-.69-1.96-.69h-2.97v6.9zm-6.51-3.15v-3.04h1.75c1.12 0 1.86.51 1.86 1.5v.02c0 .91-.75 1.52-1.9 1.52h-1.71zm-.78 3.15h.78V46.1h1.68c1.47 0 2.71-.77 2.71-2.26v-.02c0-1.36-1.03-2.19-2.59-2.19h-2.58v6.91z"></path>
            </g>
          </svg>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent3">
              Simplified web crawler · Educational demo
            </p>
            <p className="text-sm font-semibold text-[#635c51]">
              Built for BASIS Prague · Computer Science A
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl md:text-4xl">
            Explore bubbles, discover links, log keywords.
          </h1>
          <p className="max-w-2xl text-base text-[#635c51]">
            Learn how a search engine crawls the web, builds an index, and ranks
            pages.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {[
          { label: "To Visit", color: "bg-accent2" },
          { label: "Visited", color: "bg-accent" },
          { label: "Currently open", color: "bg-accent3" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2 rounded-full border border-[#d6c9b5] bg-white px-4 py-2 text-sm font-semibold"
          >
            <span className={cn("h-3 w-3 rounded-full", item.color)} />
            {item.label}
          </div>
        ))}
        <button
          type="button"
          onClick={onStartOver}
          className="ml-auto rounded-full border-2 border-ink bg-white px-5 py-2 text-sm font-semibold text-ink transition-transform hover:-translate-y-[2px]"
        >
          Start over
        </button>
      </div>
    </header>
  );
}

