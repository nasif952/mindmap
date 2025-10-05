import { useMemo } from 'react';
import { ReactFlow, Background, Controls, MiniMap, useNodesState, useEdgesState, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '../store';
import { getLayout } from '../lib/elk';

const GraphEditor = () => {
  const { understandJson, planJson, view, svgA, svgB } = useStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const { fitView } = useReactFlow();

  useMemo(() => {
    if (view === 'idea' && understandJson) {
      const initialNodes = [
        ...understandJson.key_entities.map((entity: string, i: number) => ({ id: `e-${i}`, data: { label: entity }, position: { x: 0, y: 0 }, width: 150, height: 40 })),
        ...understandJson.main_flows.map((flow: string, i: number) => ({ id: `f-${i}`, data: { label: flow }, position: { x: 0, y: 0 }, width: 200, height: 60 }))
      ];
      // A real app would derive edges from relationships
      const initialEdges = []; 

      getLayout(initialNodes, initialEdges).then(({ nodes: layoutedNodes, edges: layoutedEdges }) => {
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
        window.setTimeout(fitView, 100);
      });
    } else if (view === 'plan' && planJson) {
      // Placeholder for plan layout
      setNodes([]);
      setEdges([]);
    }
  }, [understandJson, planJson, view, setNodes, setEdges, fitView]);

  const currentSvg = view === 'idea' ? svgA : svgB;
  
  console.log(`🖼️ GraphEditor - View: ${view}, svgA: ${svgA ? 'exists' : 'null'}, svgB: ${svgB ? 'exists' : 'null'}`);
  console.log(`🎨 Current SVG length: ${currentSvg ? currentSvg.length : 0}`);

  return (
    <div className="w-full h-full relative">
      {currentSvg ? (
        <div className="w-full h-full overflow-auto p-4">
            <h3 className="text-lg font-bold mb-2">SVG Preview</h3>
            <div dangerouslySetInnerHTML={{ __html: currentSvg }} className="bg-white border rounded shadow-lg" />
        </div>
      ) : (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      )}
    </div>
  );
};

// Wrap GraphEditor in ReactFlowProvider
import { ReactFlowProvider } from '@xyflow/react';

const GraphEditorWrapper = () => (
    <ReactFlowProvider>
        <GraphEditor />
    </ReactFlowProvider>
);

export default GraphEditorWrapper;
