export type PageNode = {
  label: string;
  keywords: string[];
  links: string[];
  popularity: number;
  trusted: boolean;
  position: { x: number; y: number };
};

export type LinkEdge = { from: string; to: string };
