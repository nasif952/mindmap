import { useStore } from '../store';
import { getUnderstanding } from '../lib/api';

const IdeaForm = () => {
  const {
    ideaText,
    setIdeaText,
    setUnderstandJson,
    startLoading,
    stopLoading,
    isLoading,
    error,
  } = useStore();

  const handleSubmit = async () => {
    startLoading();
    try {
      const data = await getUnderstanding(ideaText);
      setUnderstandJson(data);
    } catch (err: any) {
      stopLoading(err.message || 'Failed to get understanding.');
    } finally {
      stopLoading();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-bold mb-4">1. Your Idea</h2>
      <textarea
        className="w-full flex-grow p-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
        value={ideaText}
        onChange={(e) => setIdeaText(e.target.value)}
        placeholder="Enter your app idea, feature, or user story..."
      />
      <button
        onClick={handleSubmit}
        disabled={isLoading || !ideaText}
        className="mt-4 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
      >
        {isLoading ? 'Analyzing...' : 'Analyze Idea'}
      </button>
      {error && <div className="mt-2 text-red-500">Error: {error}</div>}
    </div>
  );
};

export default IdeaForm;
