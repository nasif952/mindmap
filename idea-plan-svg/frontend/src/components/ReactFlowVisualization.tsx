import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Connection,
  ConnectionMode,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { useStore } from '../store';

// Dagre layout function
const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 100, ranksep: 100 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: node.width || 200, height: node.height || 80 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.targetPosition = 'top';
    node.sourcePosition = 'bottom';
    node.position = {
      x: nodeWithPosition.x - (node.width || 200) / 2,
      y: nodeWithPosition.y - (node.height || 80) / 2,
    };
  });

  return { nodes, edges };
};

// Custom node styles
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

const ReactFlowVisualization = () => {
  const { understandJson, planJson, view } = useStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const { fitView } = useReactFlow();

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Generate nodes and edges from understanding data
  const { layoutedNodes, layoutedEdges } = useMemo(() => {
    if (view === 'idea' && understandJson) {
      // Create nodes from entities
      const newNodes: Node[] = understandJson.key_entities.map((entity: string, i: number) => ({
        id: `entity-${i}`,
        type: 'default',
        data: { label: entity },
        position: { x: 0, y: 0 }, // Will be set by layout
        style: {
          ...nodeStyle,
          background: '#e1f5fe',
          borderColor: '#0277bd',
        },
        width: 200,
        height: 80,
      }));

      // Create edges from relationships (relationships are strings, so we'll create a simple connected graph)
      const newEdges: Edge[] = [];
      
      // Since relationships are descriptive strings, create connections between related entities
      // For now, create a simple chain connection between consecutive entities
      for (let i = 0; i < newNodes.length - 1; i++) {
        newEdges.push({
          id: `edge-${i}`,
          source: `entity-${i}`,
          target: `entity-${i + 1}`,
          label: understandJson.relationships[i] || 'related to',
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#0277bd', strokeWidth: 2 },
          labelStyle: { fontSize: '10px', fontWeight: 'bold' },
        });
      }
      
      // Add a connection from last to first to create a cycle if we have relationships
      if (newNodes.length > 2 && understandJson.relationships.length > 0) {
        newEdges.push({
          id: `edge-cycle`,
          source: `entity-${newNodes.length - 1}`,
          target: `entity-0`,
          label: 'completes the cycle',
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#0277bd', strokeWidth: 2 },
          labelStyle: { fontSize: '10px', fontWeight: 'bold' },
        });
      }

      return getLayoutedElements(newNodes, newEdges, 'TB');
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
          position: { x: 0, y: 0 },
          style: {
            ...nodeStyle,
            background: '#f3e5f5',
            borderColor: '#7b1fa2',
            height: 100,
          },
          width: 250,
          height: 100,
        });

        // Subtask nodes
        task.subtasks.forEach((subtask: any, subtaskIndex: number) => {
          const subtaskId = `subtask-${taskIndex}-${subtaskIndex}`;
          newNodes.push({
            id: subtaskId,
            type: 'default',
            data: { label: subtask.title },
            position: { x: 0, y: 0 },
            style: {
              ...nodeStyle,
              background: '#fff3e0',
              borderColor: '#f57c00',
              fontSize: '11px',
            },
            width: 180,
            height: 60,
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

      return getLayoutedElements(newNodes, newEdges, 'TB');
    }

    return { layoutedNodes: [], layoutedEdges: [] };
  }, [understandJson, planJson, view]);

  // Update nodes and edges when data changes
  useEffect(() => {
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    
    // Fit view after a short delay to ensure nodes are rendered
    setTimeout(() => {
      fitView({ padding: 50 });
    }, 100);
  }, [layoutedNodes, layoutedEdges, setNodes, setEdges, fitView]);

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
const ReactFlowWrapper = () => (
  <ReactFlowProvider>
    <ReactFlowVisualization />
  </ReactFlowProvider>
);

export default ReactFlowWrapper;
