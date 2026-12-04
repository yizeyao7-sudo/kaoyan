import React from 'react';
import { KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  hasApiKey: boolean;
  historyCount: number;
  onOpenApiModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  hasApiKey,
  historyCount,
  onOpenApiModal,
}) => {
  return (
    <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('evaluate')}
          className="text-lg font-serif font-bold tracking-tight text-stone-900 hover:text-tsinghua-purple transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          清华美院 · 智评
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => onSelectTab('evaluate')}
            className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'evaluate'
                ? 'border-tsinghua-purple text-tsinghua-purple'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            作品评测
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('rubric')}
            className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'rubric'
                ? 'border-tsinghua-purple text-tsinghua-purple'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            评分标准
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('history')}
            className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'history'
                ? 'border-tsinghua-purple text-tsinghua-purple'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            历史记录 ({historyCount})
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenApiModal}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasApiKey
                ? 'bg-stone-50 text-stone-800 border-stone-300 hover:border-tsinghua-purple hover:text-tsinghua-purple'
                : 'bg-tsinghua-purple text-white border-tsinghua-purple hover:bg-tsinghua-dark'
            }`}
          >
            {hasApiKey ? (
              <>
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                <span>API 已配置</span>
              </>
            ) : (
              <>
                <KeyRound size={14} className="shrink-0" />
                <span>配置 API Key</span>
              </>
            )}
          </button>
        </div>
      </div>
      {!hasApiKey && (
        <div className="bg-amber-50 border-t border-amber-200/80 px-4 py-1.5 text-center text-xs text-amber-900 flex items-center justify-center gap-2">
          <AlertCircle size={13} className="text-amber-700 shrink-0" />
          <span>本站采用访客自备密钥（BYOK）模式，使用前请先填入您自己的 Google Gemini API Key。</span>
        </div>
      )}
    </header>
  );
};
