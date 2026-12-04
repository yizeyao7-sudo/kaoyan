import React, { useState } from 'react';
import { Header } from './components/Header';
import { UploadSection } from './components/UploadSection';
import { AnalysisView } from './components/AnalysisView';
import { ResultDashboard } from './components/ResultDashboard';
import { ApiKeyModal } from './components/ApiKeyModal';
import { RubricGuide } from './components/RubricGuide';
import { HistoryPanel } from './components/HistoryPanel';
import { analyzeImage, formatGeminiError } from './services/geminiService';
import {
  clearAllHistory,
  clearStoredApiKey,
  deleteHistoryRecord,
  loadApiSettings,
  loadHistory,
  saveApiSettings,
  saveHistoryRecord,
} from './services/storageService';
import { createThumbnailDataUrl } from './utils/imageUtils';
import {
  ActiveTab,
  ApiSettings,
  AppState,
  EvaluationResult,
  HistoryRecord,
  StrictnessLevel,
} from './types';
import { AlertTriangle, KeyRound } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('evaluate');
  const [state, setState] = useState<AppState>('idle');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<string>('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [evaluatedAt, setEvaluatedAt] = useState<string | undefined>(undefined);
  const [evaluatedModel, setEvaluatedModel] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [apiSettings, setApiSettings] = useState<ApiSettings>(() => loadApiSettings());
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>(() => loadHistory());

  const hasApiKey = Boolean(apiSettings.apiKey.trim());

  const handleSaveApiSettings = (next: ApiSettings) => {
    saveApiSettings(next);
    setApiSettings(next);
  };

  const handleClearApiKey = () => {
    const cleared = clearStoredApiKey();
    setApiSettings(cleared);
  };

  const handleSubmitEvaluation = async (payload: {
    imageDataUrl: string;
    topic: string;
    notes: string;
    strictness: StrictnessLevel;
  }) => {
    if (!apiSettings.apiKey.trim()) {
      setApiModalOpen(true);
      return;
    }

    setImageSrc(payload.imageDataUrl);
    setActiveTopic(payload.topic);
    setState('analyzing');
    setErrorMsg(null);
    setActiveTab('evaluate');

    try {
      const evaluation = await analyzeImage(
        payload.imageDataUrl,
        apiSettings.apiKey,
        {
          topic: payload.topic,
          notes: payload.notes,
          model: apiSettings.model,
          strictness: payload.strictness,
        }
      );

      const nowIso = new Date().toISOString();
      setResult(evaluation);
      setEvaluatedAt(nowIso);
      setEvaluatedModel(apiSettings.model);
      setState('complete');

      const thumbnail = await createThumbnailDataUrl(payload.imageDataUrl);
      const record: HistoryRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: nowIso,
        thumbnailDataUrl: thumbnail,
        topicInput: payload.topic,
        modelUsed: apiSettings.model,
        result: evaluation,
      };
      setHistory(saveHistoryRecord(record));
    } catch (error) {
      console.error(error);
      setState('error');
      setErrorMsg(formatGeminiError(error));
    }
  };

  const handleReset = () => {
    setState('idle');
    setImageSrc(null);
    setActiveTopic('');
    setResult(null);
    setEvaluatedAt(undefined);
    setEvaluatedModel(undefined);
    setErrorMsg(null);
    setActiveTab('evaluate');
  };

  const handleSelectHistory = (record: HistoryRecord) => {
    setImageSrc(record.thumbnailDataUrl);
    setActiveTopic(record.topicInput);
    setResult(record.result);
    setEvaluatedAt(record.createdAt);
    setEvaluatedModel(record.modelUsed);
    setState('complete');
    setErrorMsg(null);
    setActiveTab('evaluate');
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(deleteHistoryRecord(id));
  };

  const handleClearHistory = () => {
    setHistory(clearAllHistory());
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper-bg text-stone-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        hasApiKey={hasApiKey}
        historyCount={history.length}
        onOpenApiModal={() => setApiModalOpen(true)}
      />

      <main className="flex-grow w-full">
        {activeTab === 'rubric' && <RubricGuide />}

        {activeTab === 'history' && (
          <HistoryPanel
            records={history}
            onSelectRecord={handleSelectHistory}
            onDeleteRecord={handleDeleteHistory}
            onClearAll={handleClearHistory}
            onGoEvaluate={() => setActiveTab('evaluate')}
          />
        )}

        {activeTab === 'evaluate' && (
          <>
            {state === 'idle' && (
              <UploadSection
                hasApiKey={hasApiKey}
                activeModel={apiSettings.model}
                onOpenApiModal={() => setApiModalOpen(true)}
                onSubmitEvaluation={handleSubmitEvaluation}
              />
            )}

            {state === 'analyzing' && imageSrc && (
              <AnalysisView imageSrc={imageSrc} topic={activeTopic} />
            )}

            {state === 'complete' && result && imageSrc && (
              <ResultDashboard
                result={result}
                imageSrc={imageSrc}
                modelUsed={evaluatedModel}
                evaluatedAt={evaluatedAt}
                onReset={handleReset}
              />
            )}

            {state === 'error' && (
              <div className="max-w-lg mx-auto mt-16 px-4">
                <div className="bg-white border border-stone-200 rounded-xl p-8 text-center space-y-5">
                  <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto text-red-600">
                    <AlertTriangle size={24} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      评判请求未能完成
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed">
                      {errorMsg || '发生未知错误，请检查网络或 API 配置。'}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setApiModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <KeyRound size={14} />
                      <span>检查 API 设置</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-5 py-2 text-xs font-medium bg-tsinghua-purple text-white rounded-lg hover:bg-tsinghua-dark transition-colors cursor-pointer"
                    >
                      返回重试
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-white border-t border-stone-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>清华美院 · 智评 — 手绘信息方向考卷 AI 模拟评判系统</p>
          <p>纯静态前端架构 · API 密钥仅保留在用户本地浏览器</p>
        </div>
      </footer>

      <ApiKeyModal
        isOpen={apiModalOpen}
        settings={apiSettings}
        onClose={() => setApiModalOpen(false)}
        onSave={handleSaveApiSettings}
        onClear={handleClearApiKey}
      />
    </div>
  );
};

export default App;