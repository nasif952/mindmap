import { useState } from 'react';
import SplitPane from './components/SplitPane';
import IdeaForm from './components/IdeaForm';
import GraphEditor from './components/GraphEditor';
import Toolbar from './components/Toolbar';
import PlanEditor from './components/PlanEditor';
import TextOutput from './components/TextOutput';
import StableReactFlow from './components/StableReactFlow';
import { useStore } from './store';

function App() {
  const { view, understandJson, planJson } = useStore();
  const [rightPanelView, setRightPanelView] = useState<'text' | 'reactflow' | 'svg'>('text');

  const hasData = (view === 'idea' && understandJson) || (view === 'plan' && planJson);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50">
      <header className="p-2 border-b bg-white shadow-sm z-10">
        <Toolbar />
      </header>
      <main className="flex-grow">
        <SplitPane>
          <div className="p-4 h-full overflow-y-auto">
            {view === 'idea' && <IdeaForm />}
            {view === 'plan' && <PlanEditor />}
          </div>
          <div className="h-full w-full bg-gray-100 flex flex-col">
            {/* Right Panel Tabs */}
            {hasData && (
              <div className="flex border-b bg-white">
                <button
                  onClick={() => setRightPanelView('text')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 ${
                    rightPanelView === 'text'
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  📝 AI Analysis
                </button>
                <button
                  onClick={() => setRightPanelView('reactflow')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 ${
                    rightPanelView === 'reactflow'
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  🔗 Interactive Flow
                </button>
                <button
                  onClick={() => setRightPanelView('svg')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 ${
                    rightPanelView === 'svg'
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  🎨 SVG Preview
                </button>
              </div>
            )}
            
            {/* Right Panel Content */}
            <div className="flex-grow p-4">
              {!hasData && (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <p>Analyze an idea or generate a plan to see visualizations</p>
                </div>
              )}
              
              {hasData && rightPanelView === 'text' && <TextOutput />}
              {hasData && rightPanelView === 'reactflow' && <StableReactFlow />}
              {hasData && rightPanelView === 'svg' && <GraphEditor />}
            </div>
          </div>
        </SplitPane>
      </main>
    </div>
  );
}

export default App;
