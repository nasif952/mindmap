import React from 'react';
import { useStore } from '../store';

// Simple fallback component when React Flow is not available
const SimpleReactFlow = () => {
  const { understandJson, planJson, view } = useStore();

  if (view === 'idea' && understandJson) {
    return (
      <div className="h-full w-full bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">🔗 Interactive Flow</h3>
        
        {/* Simple node visualization */}
        <div className="space-y-4">
          <div className="text-sm text-gray-600 mb-4">
            Entities connected by relationships:
          </div>
          
          {/* Render entities as connected boxes */}
          <div className="flex flex-wrap gap-4">
            {understandJson.key_entities.map((entity: string, i: number) => (
              <div key={i} className="relative">
                <div className="px-4 py-2 bg-blue-100 border-2 border-blue-300 rounded-lg text-sm font-medium text-blue-800">
                  {entity}
                </div>
                {i < understandJson.key_entities.length - 1 && (
                  <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 text-blue-500 text-lg">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {/* Show relationships */}
          <div className="mt-6">
            <h4 className="font-medium text-gray-700 mb-2">Relationships:</h4>
            <div className="space-y-2">
              {understandJson.relationships.map((rel: string, i: number) => (
                <div key={i} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  • {rel}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> This is a simplified view. Install the latest React Flow package for full interactive features.
          </p>
        </div>
      </div>
    );
  }

  if (view === 'plan' && planJson) {
    return (
      <div className="h-full w-full bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">📋 Plan Flow</h3>
        
        <div className="space-y-4">
          {planJson.tasks.map((task: any, i: number) => (
            <div key={i} className="border rounded-lg p-4 bg-gray-50">
              <div className="font-medium text-gray-800 mb-2">
                {i + 1}. {task.title}
              </div>
              
              {task.subtasks && task.subtasks.length > 0 && (
                <div className="ml-4 space-y-1">
                  {task.subtasks.map((subtask: any, j: number) => (
                    <div key={j} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="text-blue-500">•</span>
                      {subtask.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
      <p className="text-gray-500">No data available for visualization</p>
    </div>
  );
};

export default SimpleReactFlow;
