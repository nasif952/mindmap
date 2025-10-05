import { useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Connection,
  ConnectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '../store';

// Node styles
const nodeStyle = {
  background: '#fff',
  border: '2px solid #1a192b',
  borderRadius: '8px',
  padding: '10px',
  fontSize: '12px',
  fontWeight: '500',
  width: 200,
  height: 80,
};

const WorkingReactFlow = () => {
  const { understandJson, planJson, view } = useStore();

  // Generate nodes and edges from data
  const { initialNodes, initialEdges } = useMemo(() => {
    if (view === 'idea' && understandJson) {
      // Create nodes from entities
      const newNodes: Node[] = understandJson.key_entities.map((entity: string, i: number) => ({
        id: `entity-${i}`,
        type: 'default',
        data: { label: entity },
        position: { 
          x: (i % 3) * 250 + 50, 
          y: Math.floor(i / 3) * 150 + 50 
        },
        style: {
          ...nodeStyle,
          background: '#e1f5fe',
          borderColor: '#0277bd',
        },
      }));

      // Create edges connecting consecutive nodes
      const newEdges: Edge[] = [];
      for (let i = 0; i < newNodes.length - 1; i++) {
        newEdges.push({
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

      return { initialNodes: newNodes, initialEdges: newEdges };
    }

    if (view === 'plan' && planJson) {
      // Create nodes for tasks and subtasks
      const newNodes: Node[] = [];
      const newEdges: Edge[] = [];
      
      planJson.tasks.forEach((task: any, taskIndex: number) => {
        // Main task node
        const taskId = `task-${taskIndex}`;
        newNodes.push({
          id: taskId,
          type: 'default',
          data: { label: task.title },
          position: { x: taskIndex * 300 + 50, y: 50 },
          style: {
            ...nodeStyle,
            background: '#f3e5f5',
            borderColor: '#7b1fa2',
            height: 100,
          },
        });

        // Subtask nodes
        task.subtasks?.forEach((subtask: any, subtaskIndex: number) => {
          const subtaskId = `subtask-${taskIndex}-${subtaskIndex}`;
          newNodes.push({
            id: subtaskId,
            type: 'default',
            data: { label: subtask.title },
            position: { x: taskIndex * 300 + 50, y: 200 + subtaskIndex * 100 },
            style: {
              ...nodeStyle,
              background: '#fff3e0',
              borderColor: '#f57c00',
              fontSize: '11px',
              width: 180,
              height: 60,
            },
          });

          // Edge from task to subtask
          newEdges.push({
            id: `edge-${taskId}-${subtaskId}`,
            source: taskId,
            target: subtaskId,
            type: 'smoothstep',
            style: { stroke: '#7b1fa2', strokeWidth: 2 },
          });
        });
      });

      return { initialNodes: newNodes, initialEdges: newEdges };
    }

    return { initialNodes: [], initialEdges: [] };
  }, [understandJson, planJson, view]);

  // Update nodes and edges when data changes
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  if (!understandJson && !planJson) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <p className="text-gray-500">No data available for visualization</p>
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
const WorkingReactFlowWrapper = () => (
  <ReactFlowProvider>
    <WorkingReactFlow />
  </ReactFlowProvider>
);

export default WorkingReactFlowWrapper;
