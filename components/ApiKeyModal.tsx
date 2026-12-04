import React, { useEffect, useState } from 'react';
import {
  X,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
} from 'lucide-react';
import { ApiSettings, StoragePersistence } from '../types';
import { AVAILABLE_MODELS, testApiKey } from '../services/geminiService';
import { DEFAULT_MODEL } from '../services/storageService';

interface ApiKeyModalProps {
  isOpen: boolean;
  settings: ApiSettings;
  onClose: () => void;
  onSave: (settings: ApiSettings) => void;
  onClear: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
  onClear,
}) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || DEFAULT_MODEL);
  const [useCustomModel, setUseCustomModel] = useState(
    !AVAILABLE_MODELS.some((m) => m.id === (settings.model || DEFAULT_MODEL))
  );
  const [persistence, setPersistence] = useState<StoragePersistence>(settings.persistence);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setApiKey(settings.apiKey);
      const activeModel = settings.model || DEFAULT_MODEL;
      setModel(activeModel);
      setUseCustomModel(!AVAILABLE_MODELS.some((m) => m.id === activeModel));
      setPersistence(settings.persistence);
      setTestResult(null);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testApiKey(apiKey, model);
    setTestResult(res);
    setTesting(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      apiKey: apiKey.trim(),
      model: model.trim() || DEFAULT_MODEL,
      persistence,
    });
    onClose();
  };

  const handleClearKey = () => {
    setApiKey('');
    setTestResult(null);
    onClear();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound size={18} className="text-tsinghua-purple" />
            <h2 id="api-modal-title" className="text-base font-serif font-bold text-stone-900">
              Gemini API 密钥与模型配置
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="关闭窗口"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Privacy explanation */}
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-600 leading-relaxed flex gap-2.5">
            <ShieldCheck size={16} className="text-tsinghua-purple shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-stone-800 mb-1">本地密钥安全说明（BYOK 模式）</p>
              <p>
                本站为纯静态前端应用，您输入的 API Key 仅保存在您当前设备浏览器中，评测请求直接从浏览器发往 Google Gemini API，不会上传至任何第三方服务器。
              </p>
            </div>
          </div>

          {/* API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="gemini-api-key" className="text-sm font-medium text-stone-800">
                Google Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-tsinghua-purple hover:underline"
              >
                <span>前往 Google AI Studio 获取</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="relative">
              <input
                id="gemini-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="AIzaSy..."
                autoComplete="off"
                spellCheck={false}
                className="w-full pl-3.5 pr-20 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-tsinghua-purple/30 focus:border-tsinghua-purple text-stone-900 placeholder-stone-400"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                aria-label={showKey ? '隐藏密钥' : '显示密钥'}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Storage Mode */}
          <div>
            <span className="block text-sm font-medium text-stone-800 mb-2">密钥保存方式</span>
            <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-lg">
              <button
                type="button"
                onClick={() => setPersistence('local')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  persistence === 'local'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                记住在此浏览器（推荐个人设备）
              </button>
              <button
                type="button"
                onClick={() => setPersistence('session')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  persistence === 'session'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                仅本次会话（关闭标签页清除）
              </button>
            </div>
          </div>

          {/* Model Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-stone-800">评判模型选择</span>
              <button
                type="button"
                onClick={() => {
                  const next = !useCustomModel;
                  setUseCustomModel(next);
                  if (!next && !AVAILABLE_MODELS.some((m) => m.id === model)) {
                    setModel(DEFAULT_MODEL);
                  }
                }}
                className="text-xs text-stone-500 hover:text-tsinghua-purple underline cursor-pointer"
              >
                {useCustomModel ? '切回预设模型列表' : '手动输入模型名称'}
              </button>
            </div>

            {!useCustomModel ? (
              <div className="space-y-2">
                {AVAILABLE_MODELS.map((m) => {
                  const selected = model === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModel(m.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-tsinghua-purple bg-purple-50/40'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm font-medium text-stone-900">{m.label}</span>
                        <span className="text-xs font-mono text-stone-500">{m.badge}</span>
                      </div>
                      <p className="text-xs text-stone-500">{m.description}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="例如：gemini-4-hydrogen"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-tsinghua-purple/30 focus:border-tsinghua-purple"
              />
            )}
          </div>

          {/* Connection Test Result */}
          {testResult && (
            <div
              className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                testResult.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTest}
                disabled={testing || !apiKey.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
              >
                {testing && <Loader2 size={13} className="animate-spin" />}
                <span>测试连接</span>
              </button>
              {settings.apiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>清除密钥</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium text-white bg-tsinghua-purple hover:bg-tsinghua-dark rounded-lg transition-colors cursor-pointer"
              >
                保存配置
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
