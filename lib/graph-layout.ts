import type { Edge, Node } from "reactflow";
import {
  MarkerType,
} from "reactflow";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
} from "d3-force";
import { cn } from "@/lib/utils";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";

export const NODE_WIDTH = 140;
export const NODE_HEIGHT = 48;
export const NODE_PADDING = 48;

export function buildGraphSignature(visible: string[], edges: LinkEdge[]) {
  const nodesPart = [...visible].sort().join("|");
  const edgesPart = edges
    .map((edge) => `${edge.from}->${edge.to}`)
    .sort()
    .join("|");
  return `${nodesPart}__${edgesPart}`;
}

export function buildLayoutVersion(
  layout: Map<string, { x: number; y: number }>,
  visible: string[],
  edges: LinkEdge[]
) {
  const nodesPart = [...visible]
    .sort()
    .map((id) => {
      const pos = layout.get(id) ?? { x: 0, y: 0 };
      return `${id}:${Math.round(pos.x)}:${Math.round(pos.y)}`;
    })
    .join("|");
  const edgesPart = edges
    .map((edge) => `${edge.from}->${edge.to}`)
    .sort()
    .join("|");
  return `${nodesPart}__${edgesPart}`;
}

export function pickHandles(
  source?: { x: number; y: number },
  target?: { x: number; y: number }
) {
  if (!source || !target) {
    return { sourceHandle: "right", targetHandle: "left" };
  }

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) {
      return { sourceHandle: "right", targetHandle: "left" };
    }
    return { sourceHandle: "left", targetHandle: "right" };
  }
  if (dy >= 0) {
    return { sourceHandle: "bottom", targetHandle: "top" };
  }
  return { sourceHandle: "top", targetHandle: "bottom" };
}

export function layoutGraph({
  visible,
  edges,
  current,
  isToVisit,
  isVisited,
  layout,
  layoutVersion,
}: {
  visible: string[];
  edges: LinkEdge[];
  current: string | null;
  isToVisit: (id: string) => boolean;
  isVisited: (id: string) => boolean;
  layout: Map<string, { x: number; y: number }>;
  layoutVersion: string;
}): { flowNodes: Node[]; flowEdges: Edge[]; layoutVersion: string } {
  const flowNodes: Node[] = visible.map((id) => {
    const baseStyle =
      "rounded-full border-2 px-5 py-3 text-sm font-semibold shadow-float bg-white cursor-pointer transition-transform transition-shadow hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-14px_rgba(61,47,33,0.65)]";
    const stateStyle = isToVisit(id)
      ? "border-accent2 bg-[#ffe9d4] text-ink"
      : "border-accent bg-[#e1f4ee] text-ink";
    const currentStyle =
      current === id ? "border-accent3 ring-4 ring-accent3/20" : "";
    const position = layout.get(id) ?? { x: 0, y: 0 };

    return {
      id,
      type: "pill",
      data: { label: pageData[id].label },
      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
      draggable: false,
      selectable: false,
      className: cn(baseStyle, stateStyle, currentStyle),
      style: { width: NODE_WIDTH, height: NODE_HEIGHT },
    };
  });

  const flowEdges: Edge[] = edges
    .filter((edge) => visible.includes(edge.from) && visible.includes(edge.to))
    .map((edge) => {
      const from = layout.get(edge.from);
      const to = layout.get(edge.to);
      const { sourceHandle, targetHandle } = pickHandles(from, to);

      return {
        id: `${edge.from}-${edge.to}`,
        source: edge.from,
        target: edge.to,
        sourceHandle,
        targetHandle,
        type: "smooth",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 18,
          height: 18,
        },
        style: { stroke: "#1b1a17", strokeWidth: 2 },
      };
    });

  return { flowNodes, flowEdges, layoutVersion };
}

export function applyForceLayout(visible: string[], edges: LinkEdge[]) {
  const simNodes = visible.map((id) => ({
    id,
    x: pageData[id]?.position.x ?? 0,
    y: pageData[id]?.position.y ?? 0,
  }));

  const simEdges = edges
    .filter((edge) => visible.includes(edge.from) && visible.includes(edge.to))
    .map((edge) => ({ source: edge.from, target: edge.to }));

  const simulation = forceSimulation(simNodes)
    .force(
      "link",
      forceLink(simEdges)
        .id((d) => (d as { id: string }).id)
        .distance(180)
    )
    .force("charge", forceManyBody().strength(-350))
    .force("center", forceCenter(0, 0))
    .force("collide", forceCollide(Math.max(NODE_WIDTH, NODE_HEIGHT) * 0.8))
    .stop();

  for (let i = 0; i < 140; i += 1) {
    simulation.tick();
  }

  let minX = Infinity;
  let minY = Infinity;
  simNodes.forEach((node) => {
    if (node.x < minX) minX = node.x;
    if (node.y < minY) minY = node.y;
  });

  const offsetX = Number.isFinite(minX) ? -minX + NODE_PADDING : NODE_PADDING;
  const offsetY = Number.isFinite(minY) ? -minY + NODE_PADDING : NODE_PADDING;

  const layout = new Map<string, { x: number; y: number }>();
  simNodes.forEach((node) => {
    layout.set(node.id, { x: node.x + offsetX, y: node.y + offsetY });
  });

  return layout;
}
