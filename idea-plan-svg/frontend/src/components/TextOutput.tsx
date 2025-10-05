import { useStore } from '../store';

const TextOutput = () => {
  const { understandJson, planJson, view } = useStore();

  if (view === 'idea' && understandJson) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-sm border max-h-[600px] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800">🤖 AI Understanding & Feedback</h2>
        
        {/* Key Entities */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-blue-700">🎯 Key Entities</h3>
          <div className="flex flex-wrap gap-2">
            {understandJson.key_entities.map((entity: string, i: number) => (
              <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {entity}
              </span>
            ))}
          </div>
        </div>

        {/* Relationships */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-green-700">🔗 Relationships</h3>
          {understandJson.relationships && understandJson.relationships.length > 0 ? (
            <div className="space-y-2">
              {understandJson.relationships.map((relationship: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <span className="text-green-600 mt-1">•</span>
                  <span className="text-gray-700 leading-relaxed">{relationship}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No explicit relationships found in the analysis.</p>
          )}
        </div>

        {/* AI Feedback */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-purple-700">💡 AI Thoughts & Feedback</h3>
          
          {/* What Works */}
          <div className="mb-4">
            <h4 className="font-medium text-green-600 mb-2">✅ Strengths</h4>
            <ul className="space-y-1">
              {understandJson.ai_feedback.what_works.map((item: string, i: number) => (
                <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-green-200">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Risks */}
          <div className="mb-4">
            <h4 className="font-medium text-red-600 mb-2">⚠️ Potential Risks</h4>
            <ul className="space-y-1">
              {understandJson.ai_feedback.risks.map((item: string, i: number) => (
                <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-red-200">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Suggestions */}
          <div>
            <h4 className="font-medium text-blue-600 mb-2">💭 Suggestions</h4>
            <ul className="space-y-1">
              {understandJson.ai_feedback.suggestions.map((item: string, i: number) => (
                <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-blue-200">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'plan' && planJson) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-sm border max-h-[600px] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800">📋 AI Generated Plan</h2>
        
        <div className="space-y-4">
          {planJson.tasks.map((task: any, i: number) => (
            <div key={i} className="border rounded-lg p-4 bg-gray-50">
              <h3 className="font-semibold text-lg text-gray-800 mb-2">
                {i + 1}. {task.title}
              </h3>
              
              {task.subtasks.length > 0 && (
                <div className="ml-4">
                  <h4 className="font-medium text-gray-600 mb-2">Subtasks:</h4>
                  <ul className="space-y-1">
                    {task.subtasks.map((subtask: any, j: number) => (
                      <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{subtask.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-500">
      No data available. Please analyze an idea or generate a plan first.
    </div>
  );
};

export default TextOutput;
