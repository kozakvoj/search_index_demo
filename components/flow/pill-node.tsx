import * as React from "react";
import { Handle, Position, type NodeProps } from "reactflow";

type PillNodeData = {
  label: string;
};

export default function PillNode({ data }: NodeProps<PillNodeData>) {
  return (
    <div className="h-full w-full">
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="right"
        type="target"
        position={Position.Right}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="bottom"
        type="target"
        position={Position.Bottom}
        className="opacity-0 pointer-events-none"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="opacity-0 pointer-events-none"
      />
      <div className="flex h-full w-full items-center justify-center">
        {data.label}
      </div>
    </div>
  );
}
