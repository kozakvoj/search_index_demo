import * as React from "react";
import ReactFlow, {
  type Edge,
  type Node,
  type ReactFlowInstance,
  useNodesInitialized,
} from "reactflow";
import "reactflow/dist/style.css";
import {
  NODE_HEIGHT,
  NODE_PADDING,
  NODE_WIDTH,
  buildGraphSignature,
  buildLayoutVersion,
  layoutGraph,
} from "@/lib/graph-layout";
import type { LinkEdge } from "@/lib/types";
import { pageData } from "@/lib/page-data";
import PillNode from "@/components/flow/pill-node";
import SmoothFlowEdge from "@/components/flow/smooth-flow-edge";
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation } from "d3-force";
import { cn } from "@/lib/utils";

type GraphViewProps = {
  nodes: Node[];
  edges: Edge[];
  layoutVersion: string;
  hasStarted: boolean;
  hasHydrated: boolean;
  computedIds: string[];
  linkEdges: LinkEdge[];
  toVisit: string[];
  visited: string[];
  current: string | null;
  resetToken: number;
  onStart: () => void;
  onNodeClick: (id: string) => void;
};

export function GraphView({
  nodes,
  edges,
  layoutVersion,
  hasStarted,
  hasHydrated,
  computedIds,
  linkEdges,
  toVisit,
  visited,
  current,
  resetToken,
  onStart,
  onNodeClick,
}: GraphViewProps) {
  const flowInstanceRef = React.useRef<ReactFlowInstance | null>(null);
  const nodesInitialized = useNodesInitialized();
  const didInitialFitRef = React.useRef(false);
  const lastLayoutFitTokenRef = React.useRef<string>("");
  const [layoutReady, setLayoutReady] = React.useState(false);
  const nodeTypes = React.useMemo(() => ({ pill: PillNode }), []);
  const [liveNodes, setLiveNodes] = React.useState<Node[]>(nodes);
  const [liveEdges, setLiveEdges] = React.useState<Edge[]>(edges);
  const liveNodesRef = React.useRef<Node[]>(nodes);
  const simRef = React.useRef<ReturnType<typeof forceSimulation> | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastFrameRef = React.useRef(0);
  const lastSignatureRef = React.useRef<string>("");
  const lastGraphRef = React.useRef({ nodes: 0, edges: 0 });

  const fitToGraph = React.useCallback(
    (reason: "initial" | "layout") => {
      const instance = flowInstanceRef.current;
      if (!instance) return;
      const frame = requestAnimationFrame(() => {
        const frame2 = requestAnimationFrame(() => {
          const runFit = () => {
            instance.fitView({
              padding: 0.3,
              includeHiddenNodes: true,
              minZoom: 0.2,
              maxZoom: 1.2,
              duration: 300,
            });
            if (reason === "initial") {
              setLayoutReady(true);
            }
          };
          if (reason === "layout") {
            setTimeout(runFit, 220);
          } else {
            setTimeout(runFit, 200);
          }
        });
        return () => cancelAnimationFrame(frame2);
      });
      return () => cancelAnimationFrame(frame);
    },
    []
  );

  React.useEffect(() => {
    if (!hasStarted) return;
    if (!flowInstanceRef.current) return;
    if (!nodesInitialized) return;
    if (nodes.length === 0) return;
    if (!didInitialFitRef.current) {
      didInitialFitRef.current = true;
      fitToGraph("initial");
      return;
    }
    if (lastLayoutFitTokenRef.current === layoutVersion) return;
    lastLayoutFitTokenRef.current = layoutVersion;
    fitToGraph("layout");
  }, [hasStarted, layoutVersion, fitToGraph, nodes.length, nodesInitialized]);

  React.useEffect(() => {
    if (!hasStarted) return;
    if (nodes.length === 0) return;
    if (layoutReady) return;
    const timeout = window.setTimeout(() => {
      setLayoutReady(true);
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [hasStarted, nodes.length, layoutReady]);

  React.useEffect(() => {
    const signature = buildGraphSignature(computedIds, linkEdges);
    if (lastSignatureRef.current === signature) {
      return;
    }
    lastSignatureRef.current = signature;
    setLiveNodes(nodes);
    setLiveEdges(edges);
  }, [nodes, edges, computedIds, linkEdges]);

  const derivedNodes = React.useMemo(() => {
    if (!hasStarted || liveNodes.length === 0) {
      return liveNodes;
    }
    const layout = new Map<string, { x: number; y: number }>();
    liveNodes.forEach((node) => {
      layout.set(node.id, {
        x: node.position.x + NODE_WIDTH / 2,
        y: node.position.y + NODE_HEIGHT / 2,
      });
    });
    const { flowNodes } = layoutGraph({
      visible: computedIds,
      edges: linkEdges,
      current,
      isToVisit: (id) => toVisit.includes(id),
      isVisited: (id) => visited.includes(id),
      layout,
      layoutVersion: buildGraphSignature(computedIds, linkEdges),
    });
    return flowNodes;
  }, [hasStarted, liveNodes, computedIds, linkEdges, toVisit, visited, current]);

  React.useEffect(() => {
    liveNodesRef.current = liveNodes;
  }, [liveNodes]);

  React.useEffect(() => {
    if (!hasStarted) return;
    if (computedIds.length === 0) return;
    const prev = lastGraphRef.current;
    const addedNodes = computedIds.length > prev.nodes;
    const addedEdges = linkEdges.length > prev.edges;
    lastGraphRef.current = { nodes: computedIds.length, edges: linkEdges.length };
    if (!addedNodes && !addedEdges) {
      return;
    }

    const simNodes = computedIds.map((id) => {
      const existing = liveNodesRef.current.find((node) => node.id === id);
      return {
        id,
        x: existing?.position.x ?? pageData[id]?.position.x ?? 0,
        y: existing?.position.y ?? pageData[id]?.position.y ?? 0,
      };
    });

    const simEdges = linkEdges
      .filter((edge) => computedIds.includes(edge.from) && computedIds.includes(edge.to))
      .map((edge) => ({ source: edge.from, target: edge.to }));

    if (simRef.current) {
      simRef.current.stop();
    }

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
      .alpha(0.25)
      .alphaDecay(0.008)
      .velocityDecay(0.6);

    simRef.current = simulation;

    const start = performance.now();
    const tick = (time: number) => {
      if (time - lastFrameRef.current < 50) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      lastFrameRef.current = time;
      const layout = new Map<string, { x: number; y: number }>();
      let minX = Infinity;
      let minY = Infinity;
      simNodes.forEach((node) => {
        if (node.x < minX) minX = node.x;
        if (node.y < minY) minY = node.y;
      });
      const offsetX = Number.isFinite(minX) ? -minX + NODE_PADDING : NODE_PADDING;
      const offsetY = Number.isFinite(minY) ? -minY + NODE_PADDING : NODE_PADDING;
      simNodes.forEach((node) => {
        layout.set(node.id, { x: node.x + offsetX, y: node.y + offsetY });
      });
      const version = buildLayoutVersion(layout, computedIds, linkEdges);
      const { flowNodes, flowEdges } = layoutGraph({
        visible: computedIds,
        edges: linkEdges,
        current,
        isToVisit: (id) => toVisit.includes(id),
        isVisited: (id) => visited.includes(id),
        layout,
        layoutVersion: version,
      });
      setLiveNodes(flowNodes);
      setLiveEdges(flowEdges);

      if (time - start >= 2200) {
        simulation.stop();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      simulation.stop();
    };
  }, [hasStarted, computedIds, linkEdges, toVisit, visited, current]);

  React.useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (simRef.current) {
      simRef.current.stop();
      simRef.current = null;
    }
    setLiveNodes([]);
    setLiveEdges([]);
    setLayoutReady(false);
    lastSignatureRef.current = "";
    lastGraphRef.current = { nodes: 0, edges: 0 };
  }, [resetToken]);

  const validatedNodes = React.useMemo(() => {
    return derivedNodes
      .map((node) => {
        if (node.type && !(node.type in nodeTypes)) {
          const { type, ...rest } = node;
          return rest as Node;
        }
        return node;
      })
      .filter((node) => {
        const hasId = typeof node.id === "string" && node.id.length > 0;
        const hasPosition =
          typeof node.position?.x === "number" &&
          typeof node.position?.y === "number";
        const hasLabel =
          typeof (node.data as { label?: string } | undefined)?.label ===
          "string";
        if (!hasId || !hasPosition || !hasLabel) {
          return false;
        }
        return true;
      });
  }, [derivedNodes, nodeTypes]);

  const safeNodes =
    hasStarted && (derivedNodes.length === 0 || validatedNodes.length === 0)
      ? [
          {
            id: "debug",
            position: { x: 100, y: 100 },
            data: { label: "DEBUG NODE" },
          } as Node,
        ]
      : validatedNodes;
  const safeEdges = liveEdges;

  return (
    <div className="relative h-full w-full">
      {hasHydrated && !hasStarted && (
        <div className="absolute inset-0 rounded-[24px] radial-bg">
          <div className="flex h-full w-full items-center justify-center">
            <div className="w-full max-w-sm rounded-[22px] border border-[#d6c9b5] bg-white/90 p-6 text-center shadow-float backdrop-blur">
              <h3 className="mb-2 text-lg font-semibold text-ink">
                Start crawling
              </h3>
              <p className="mb-4 text-sm text-[#635c51]">
                Start to see the first page. Then click it to reveal links.
              </p>
              <button
                type="button"
                onClick={onStart}
                className="rounded-full border-2 border-ink bg-ink px-5 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-[2px]"
              >
                Start
              </button>
            </div>
          </div>
        </div>
      )}
      <div
        className={cn(
          "h-full w-full",
          !layoutReady && "opacity-0 pointer-events-none"
        )}
      >
        <ReactFlow
          nodes={safeNodes}
          edges={safeEdges}
          nodeTypes={nodeTypes}
          edgeTypes={{ smooth: SmoothFlowEdge }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          minZoom={0.2}
          maxZoom={1.2}
          onNodeClick={(_, node) => onNodeClick(node.id)}
          onInit={(instance) => {
            flowInstanceRef.current = instance;
          }}
          proOptions={{ hideAttribution: true }}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
