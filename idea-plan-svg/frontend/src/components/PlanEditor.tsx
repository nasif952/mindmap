import { useStore } from '../store';

const PlanEditor = () => {
  const planJson = useStore((state) => state.planJson);

  if (!planJson) {
    return <div className="text-gray-500">Generate a plan to see it here.</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-bold mb-4">2. AI-Generated Plan</h2>
      <div className="flex-grow p-4 border rounded-md bg-gray-50 overflow-auto">
        <pre className="text-sm whitespace-pre-wrap">{JSON.stringify(planJson, null, 2)}</pre>
      </div>
    </div>
  );
};

export default PlanEditor;
