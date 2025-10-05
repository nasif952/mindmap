import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Using schemas from backend as a reference, not a hard import
// In a monorepo, these could be shared types.
type UnderstandSchema = any; 
type PlanSchema = any;

type AppState = {
  ideaId: string | null;
  ideaText: string;
  understandJson: UnderstandSchema | null;
  planJson: PlanSchema | null;
  
  svgA: string | null;
  svgB: string | null;

  view: 'idea' | 'plan';
  isLoading: boolean;
  error: string | null;

  setIdeaText: (text: string) => void;
  setUnderstandJson: (json: UnderstandSchema) => void;
  setPlanJson: (json: PlanSchema) => void;
  setSvgA: (svg: string) => void;
  setSvgB: (svg: string) => void;
  setView: (view: 'idea' | 'plan') => void;
  startLoading: () => void;
  stopLoading: (error?: string) => void;
  reset: () => void;
};

export const useStore = create<AppState>()(devtools((set) => ({
  ideaId: null,
  ideaText: 'A platform for artists to collaborate on music projects in real-time, with shared DAW-like features in the browser.',
  understandJson: null,
  planJson: null,
  svgA: null,
  svgB: null,
  view: 'idea',
  isLoading: false,
  error: null,

  setIdeaText: (text) => set({ ideaText: text }),
  setUnderstandJson: (json) => set({ understandJson: json, ideaId: json?.provenance?.idea_id || null }),
  setPlanJson: (json) => set({ planJson: json }),
  setSvgA: (svg) => set({ svgA: svg }),
  setSvgB: (svg) => set({ svgB: svg }),
  setView: (view) => set({ view }),
  startLoading: () => set({ isLoading: true, error: null }),
  stopLoading: (error) => set({ isLoading: false, error: error || null }),
  reset: () => set({
    ideaId: null,
    ideaText: '',
    understandJson: null,
    planJson: null,
    svgA: null,
    svgB: null,
    view: 'idea',
    isLoading: false,
    error: null,
  }),
})));
