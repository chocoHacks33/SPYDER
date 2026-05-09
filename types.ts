
export interface AnalysisResult {
  id: string;
  title: string;
  description: string;
  features: string[];
  recreatedCode: string;
  uiSpec?: string;
  thumbnail: string;
  timestamp: number;
}

export interface AnalysisBlueprint {
  title: string;
  description: string;
  features: string[];
  uiSpec: string;
}

export interface ProcessingState {
  isAnalyzing: boolean;
  progress: number;
  status: string;
  error?: string;
}
