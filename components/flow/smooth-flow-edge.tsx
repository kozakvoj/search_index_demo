import * as React from "react";
import { BaseEdge, type EdgeProps, MarkerType, Position } from "reactflow";

export default function SmoothFlowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
}: EdgeProps) {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const distance = Math.hypot(dx, dy) || 1;

  const offset = clamp(distance * 0.35, 60, 220);
  const shortness = Math.max(0, (160 - distance) / 160);
  const normal = { x: -dy / distance, y: dx / distance };
  const loopOffset = shortness * 24 * hashSign(id);

  const sourceDir = directionFromPosition(sourcePosition);
  const targetDir = directionFromPosition(targetPosition);

  const c1x = sourceX + sourceDir.x * offset + normal.x * loopOffset;
  const c1y = sourceY + sourceDir.y * offset + normal.y * loopOffset;
  const c2x = targetX + targetDir.x * offset + normal.x * loopOffset;
  const c2y = targetY + targetDir.y * offset + normal.y * loopOffset;

  const edgePath = `M ${sourceX},${sourceY} C ${c1x},${c1y} ${c2x},${c2y} ${targetX},${targetY}`;

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd ?? { type: MarkerType.ArrowClosed }}
      style={{
        stroke: "#1b1a17",
        strokeWidth: 2.4,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        ...style,
      }}
    />
  );
}

function directionFromPosition(position?: Position) {
  switch (position) {
    case Position.Left:
      return { x: -1, y: 0 };
    case Position.Right:
      return { x: 1, y: 0 };
    case Position.Top:
      return { x: 0, y: -1 };
    case Position.Bottom:
      return { x: 0, y: 1 };
    default:
      return { x: 1, y: 0 };
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hashSign(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash + value.charCodeAt(i)) % 2;
  }
  return hash === 0 ? 1 : -1;
}
