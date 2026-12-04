import React from 'react';
import { HistoryRecord } from '../types';
import { Trash2, ArrowUpRight, Clock, Image as ImageIcon } from 'lucide-react';

interface HistoryPanelProps {
  records: HistoryRecord[];
  onSelectRecord: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onGoEvaluate: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  records,
  onSelectRecord,
  onDeleteRecord,
  onClearAll,
  onGoEvaluate,
}) => {
  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-stone-500 mb-2">
            Local Evaluation Archive
          </p>
          <h2 className="text-3xl font-serif font-bold text-stone-900">本地评测历史记录</h2>
          <p className="text-sm text-stone-600 mt-1">
            最近 {records.length} 条评测结果仅保存在当前浏览器的本地存储中，便于纵向对比多稿修改进度。
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-600 bg-white border border-stone-200 hover:border-red-300 hover:bg-red-50 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Trash2 size={14} />
            <span>清空全部记录</span>
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <ImageIcon size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-serif font-bold text-stone-900">暂无评测记录</h3>
            <p className="text-sm text-stone-500">上传您的第一张手绘考卷并完成 AI 评判后，报告将自动归档于此。</p>
          </div>
          <button
            type="button"
            onClick={onGoEvaluate}
            className="px-5 py-2.5 text-sm font-medium bg-tsinghua-purple text-white rounded-lg hover:bg-tsinghua-dark transition-colors cursor-pointer"
          >
            前往评测作品
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {records.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col hover:border-stone-300 transition-colors"
            >
              <div className="aspect-[4/3] bg-stone-100 border-b border-stone-200 overflow-hidden relative">
                <img
                  src={item.thumbnailDataUrl}
                  alt={item.result.topic}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock size={12} />
                      {formatDate(item.createdAt)}
                    </span>
                    <span className="font-mono">{item.modelUsed}</span>
                  </div>

                  <h3 className="font-serif font-bold text-lg text-stone-900 line-clamp-1 mb-2">
                    《{item.result.topic}》
                  </h3>

                  <div className="flex items-baseline justify-between">
                    <div className="font-serif font-bold text-2xl text-tsinghua-purple tabular-nums">
                      {item.result.scores.total}
                      <span className="text-xs font-normal text-stone-400 ml-1">/ 150</span>
                    </div>
                    <span className="text-xs font-medium text-stone-700">
                      {item.result.tier}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectRecord(item)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-tsinghua-purple hover:underline cursor-pointer"
                  >
                    <span>查看完整报告</span>
                    <ArrowUpRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(item.id)}
                    className="p-1.5 text-stone-400 hover:text-red-600 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
                    aria-label="删除此条记录"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
