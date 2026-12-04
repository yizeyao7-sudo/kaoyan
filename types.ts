export interface EvaluationScores {
  visualEffects: number;  // 画面效果 (30%) - Color & Subject Shaping
  creativity: number;     // 切题与创意 (30%) - Relevance & Idea
  infoExpression: number; // 信息表达层次 (20%) - Information Hierarchy
  composition: number;    // 构图与布局 (20%) - Layout & Structure
  total: number;          // Weighted Total out of 150
}

export interface EvaluationResult {
  topic: string;          // 题目/主题 (Exam Topic/Title)
  tier: string;           // 评判档位 (e.g. 第四档：基本合格)
  scores: EvaluationScores;
  analysis: {
    visualEffectsComment: string;   // Analysis of Color & Subject Shaping
    creativityComment: string;      // Analysis of Relevance & Creativity
    infoExpressionComment: string;  // Analysis of Information Hierarchy
    compositionComment: string;     // Analysis of Composition
  };
  summary: string;        // General summary
  suggestions: string[];  // List of improvements
  comparison: string;     // Comparison with excellent works
}

export type AppState = 'idle' | 'analyzing' | 'complete' | 'error';

export type ActiveTab = 'evaluate' | 'rubric' | 'history';

export type StrictnessLevel = 'strict' | 'ultra';

export type StoragePersistence = 'local' | 'session';

export interface ApiSettings {
  apiKey: string;
  model: string;
  persistence: StoragePersistence;
}

export interface HistoryRecord {
  id: string;
  createdAt: string;
  thumbnailDataUrl: string;
  topicInput: string;
  modelUsed: string;
  result: EvaluationResult;
}