import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Connection,
  ConnectionMode,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '../store';

const StableReactFlow = () => {
  const { understandJson, planJson, view } = useStore();

  // Create stable nodes and edges with useMemo
  const { initialNodes, initialEdges } = useMemo(() => {
    if (view === 'idea' && understandJson) {
      // Create nodes from entities
      const nodes: Node[] = understandJson.key_entities.map((entity: string, i: number) => ({
        id: `entity-${i}`,
        type: 'default',
        data: { label: entity },
        position: { 
          x: (i % 3) * 250 + 50, 
          y: Math.floor(i / 3) * 150 + 50 
        },
        style: {
          background: '#e1f5fe',
          border: '2px solid #0277bd',
          borderRadius: '8px',
          padding: '10px',
          fontSize: '12px',
          fontWeight: '500',
          width: 200,
          height: 80,
          cursor: 'grab',
        },
      }));

      // Create edges connecting consecutive nodes
      const edges: Edge[] = [];
      for (let i = 0; i < nodes.length - 1; i++) {
        edges.push({
          id: `edge-${i}`,
          source: `entity-${i}`,
          target: `entity-${i + 1}`,
          label: understandJson.relationships[i] || 'connected to',
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#0277bd', strokeWidth: 2 },
          labelStyle: { fontSize: '10px', fontWeight: 'bold' },
        });
      }

      return { initialNodes: nodes, initialEdges: edges };
    }

    if (view === 'plan' && planJson) {
      const nodes: Node[] = [];
      const edges: Edge[] = [];
      
      planJson.tasks.forEach((task: any, taskIndex: number) => {
        // Main task node
        const taskId = `task-${taskIndex}`;
        nodes.push({
          id: taskId,
          type: 'default',
          data: { label: task.title },
          position: { x: taskIndex * 300 + 50, y: 50 },
          style: {
            background: '#f3e5f5',
            border: '2px solid #7b1fa2',
            borderRadius: '8px',
            padding: '10px',
            fontSize: '12px',
            fontWeight: '500',
            width: 200,
            height: 100,
            cursor: 'grab',
          },
        });

        // Subtask nodes
        task.subtasks?.forEach((subtask: any, subtaskIndex: number) => {
          const subtaskId = `subtask-${taskIndex}-${subtaskIndex}`;
          nodes.push({
            id: subtaskId,
            type: 'default',
            data: { label: subtask.title },
            position: { x: taskIndex * 300 + 50, y: 200 + subtaskIndex * 100 },
            style: {
              background: '#fff3e0',
              border: '2px solid #f57c00',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '11px',
              fontWeight: '500',
              width: 180,
              height: 60,
              cursor: 'grab',
            },
          });

          // Edge from task to subtask
          edges.push({
            id: `edge-${taskId}-${subtaskId}`,
            source: taskId,
            target: subtaskId,
            type: 'smoothstep',
            style: { stroke: '#7b1fa2', strokeWidth: 2 },
          });
        });
      });

      return { initialNodes: nodes, initialEdges: edges };
    }

    return { initialNodes: [], initialEdges: [] };
  }, [view, understandJson, planJson]);

  // Interactive state for nodes and edges
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  // Update state when initial data changes
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  // Show empty state if no data
  if (!understandJson && !planJson) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <p className="text-gray-500">No data available for visualization</p>
      </div>
    );
  }

  // Show empty state if no nodes
  if (initialNodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <p className="text-gray-500">
          {view === 'idea' ? 'No entities found in idea' : 'No tasks found in plan'}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-white rounded-lg border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        connectionMode={ConnectionMode.Loose}
        fitView
        attributionPosition="bottom-left"
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
      >
        <Background color="#f1f5f9" />
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            if (node.style?.background) return node.style.background as string;
            return '#e1f5fe';
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
          position="bottom-right"
        />
      </ReactFlow>
    </div>
  );
};

// Wrapper component with ReactFlowProvider
const StableReactFlowWrapper = () => (
  <ReactFlowProvider>
    <StableReactFlow />
  </ReactFlowProvider>
);

export default StableReactFlowWrapper;
