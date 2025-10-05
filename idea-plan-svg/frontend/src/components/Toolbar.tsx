import { useStore } from '../store';
import { getPlan, getSvgA, getSvgB } from '../lib/api';
import { downloadSvg, downloadPng } from '../lib/svg';
import { computePlanLayout } from '../lib/elk';

const Toolbar = () => {
  const {
    view, setView, understandJson, planJson, setPlanJson, 
    svgA, setSvgA, svgB, setSvgB, startLoading, stopLoading, isLoading
  } = useStore();
  const handleGeneratePlan = async () => {
    if (!understandJson) return;
    startLoading();
    try {
      const plan = await getPlan(understandJson);
      setPlanJson(plan);
      setView('plan');
    } catch (err: any) { 
      stopLoading(err.message); 
    }
    finally { stopLoading(); }
  };

  const handleGenerateSvgA = async () => {
    if (!understandJson) return;
    startLoading();
    try {
        // Create nodes from entities with more organic positioning
        const mockNodes = understandJson.key_entities.map((entity: string, i: number) => {
          const angle = (i / understandJson.key_entities.length) * 2 * Math.PI;
          const radius = Math.min(300, 50 + i * 40);
          const centerX = 600;
          const centerY = 400;
          
          const x = Math.round(centerX + Math.cos(angle) * radius - 90);
          const y = Math.round(centerY + Math.sin(angle) * radius - 30);
          
          return {
            id: `e-${i}`, 
            x: x, 
            y: y, 
            width: 180, 
            height: 60,
            label: entity
          };
        });
        
        // Create edges connecting consecutive nodes to show relationships
        const mockEdges: any[] = [];
        for (let i = 0; i < mockNodes.length - 1; i++) {
          const sourceNode = mockNodes[i];
          const targetNode = mockNodes[i + 1];
          
          mockEdges.push({
            id: `edge-${i}`,
            source: sourceNode.id,
            target: targetNode.id,
            points: [
              { x: sourceNode.x + sourceNode.width/2, y: sourceNode.y + sourceNode.height },
              { x: targetNode.x + targetNode.width/2, y: targetNode.y }
            ],
            label: understandJson.relationships[i] || 'connected to'
          });
        }
        
        // Add a final edge to complete the cycle
        if (mockNodes.length > 2) {
          const lastNode = mockNodes[mockNodes.length - 1];
          const firstNode = mockNodes[0];
          
          mockEdges.push({
            id: `edge-cycle`,
            source: lastNode.id,
            target: firstNode.id,
            points: [
              { x: lastNode.x + lastNode.width/2, y: lastNode.y + lastNode.height },
              { x: firstNode.x + firstNode.width/2, y: firstNode.y }
            ],
            label: 'completes workflow'
          });
        }
        
        const layout = { nodes: mockNodes, edges: mockEdges, canvas: { width: 1200, height: 800 } };
        const svg = await getSvgA(understandJson, layout);
        setSvgA(svg);
    } catch (err: any) { stopLoading(err.message); }
    finally { stopLoading(); }
  };
  
  const handleGenerateSvgB = async () => {
    if (!planJson) return;
    startLoading();
    try {
      // Compute proper layout using ELK
      const layout = await computePlanLayout(planJson);
      console.log('📋 Plan JSON:', planJson);
      console.log('📐 Layout for SVG-B:', layout);
      
      // Generate SVG with the computed layout
      const svg = await getSvgB(planJson, layout);
      console.log('🎨 Generated SVG length:', svg.length);
      console.log('🎨 SVG content preview:', svg.substring(0, 200) + '...');
      
      setSvgB(svg);
    } catch (err: any) { 
      console.error('❌ SVG-B generation failed:', err);
      stopLoading(err.message); 
    }
    finally { stopLoading(); }
  };

  const handleExport = (format: 'svg' | 'png') => {
    const svgToExport = view === 'idea' ? svgA : svgB;
    if (!svgToExport) return;
    const filename = `export-${view}-${Date.now()}`;
    const width = view === 'idea' ? 1200 : 1200;
    const height = view === 'idea' ? 800 : 1000;

    if (format === 'svg') {
      downloadSvg(svgToExport, `${filename}.svg`);
    } else {
      downloadPng(svgToExport, `${filename}.png`, width, height);
    }
  };

  return (
    <div className="flex items-center justify-between w-full">
        <div className="flex items-center space-x-2">
            <button onClick={() => setView('idea')} className={`px-3 py-1 rounded-md text-sm font-medium ${view === 'idea' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Idea View</button>
            <button onClick={() => setView('plan')} disabled={!planJson} className={`px-3 py-1 rounded-md text-sm font-medium ${view === 'plan' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'} disabled:text-gray-400 disabled:cursor-not-allowed`}>Plan View</button>
        </div>
        <div className="flex-grow flex justify-center items-center space-x-2">
            <button onClick={handleGeneratePlan} disabled={!understandJson || isLoading} className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 disabled:bg-gray-400">Generate Plan</button>
            <button onClick={view === 'idea' ? handleGenerateSvgA : handleGenerateSvgB} disabled={isLoading || (view === 'idea' ? !understandJson : !planJson)} className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 disabled:bg-gray-400">Preview SVG</button>
        </div>
        <div className="flex items-center space-x-2">
            <button onClick={() => handleExport('svg')} disabled={!svgA && !svgB} className="px-3 py-1 text-sm rounded-md border bg-white hover:bg-gray-50 disabled:opacity-50">Export SVG</button>
            <button onClick={() => handleExport('png')} disabled={!svgA && !svgB} className="px-3 py-1 text-sm rounded-md border bg-white hover:bg-gray-50 disabled:opacity-50">Export PNG</button>
        </div>
    </div>
  );
};

export default Toolbar;
