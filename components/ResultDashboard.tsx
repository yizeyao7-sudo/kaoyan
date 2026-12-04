import React, { useState } from 'react';
import { EvaluationResult } from '../types';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import {
  Award,
  Target,
  Layers,
  Palette,
  Compass,
  Copy,
  Check,
  Printer,
  RotateCcw,
  ZoomIn,
  X,
} from 'lucide-react';

interface ResultDashboardProps {
  result: EvaluationResult;
  imageSrc: string;
  modelUsed?: string;
  evaluatedAt?: string;
  onReset: () => void;
}

export const ResultDashboard: React.FC<ResultDashboardProps> = ({
  result,
  imageSrc,
  modelUsed,
  evaluatedAt,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const chartData = [
    { subject: '画面效果', score: result.scores.visualEffects, fullMark: 100 },
    { subject: '切题与创意', score: result.scores.creativity, fullMark: 100 },
    { subject: '信息表达', score: result.scores.infoExpression, fullMark: 100 },
    { subject: '构图布局', score: result.scores.composition, fullMark: 100 },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 126) return 'text-tsinghua-purple';
    if (score >= 114) return 'text-emerald-700';
    if (score >= 102) return 'text-amber-700';
    return 'text-red-700';
  };

  const getTierLabel = (score: number) => {
    if (result.tier) return result.tier;
    if (score >= 138) return '第一档 · 卓越';
    if (score >= 126) return '第二档 · 优秀';
    if (score >= 114) return '第三档 · 良好';
    if (score >= 102) return '第四档 · 基本合格';
    return '第五档 · 待提升（不及格）';
  };

  const formatTimestamp = (iso?: string) => {
    if (!iso) return '刚刚';
    try {
      return new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleCopyMarkdown = async () => {
    const md = [
      `# 清华美院手绘信息方向考卷评测报告`,
      ``,
      `- **考试题目**：《${result.topic}》`,
      `- **综合得分**：${result.scores.total} / 150（${getTierLabel(result.scores.total)}）`,
      modelUsed ? `- **评判模型**：${modelUsed}` : '',
      ``,
      `## 四维评分明细`,
      `- 画面效果 (30%)：${result.scores.visualEffects} / 100`,
      `- 切题与创意 (30%)：${result.scores.creativity} / 100`,
      `- 信息表达层次 (20%)：${result.scores.infoExpression} / 100`,
      `- 构图与布局 (20%)：${result.scores.composition} / 100`,
      ``,
      `## 综合评语`,
      result.summary,
      ``,
      `## 分维度剖析`,
      `### 画面效果`,
      result.analysis.visualEffectsComment,
      ``,
      `### 切题与创意`,
      result.analysis.creativityComment,
      ``,
      `### 信息表达层次`,
      result.analysis.infoExpressionComment,
      ``,
      `### 构图与布局`,
      result.analysis.compositionComment,
      ``,
      `## 修改建议`,
      ...result.suggestions.map((s, idx) => `${idx + 1}. ${s}`),
      ``,
      `## 高分卷对比分析`,
      result.comparison,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const weightedRows = [
    {
      label: '画面效果',
      weight: '30%',
      raw: result.scores.visualEffects,
      weighted: (result.scores.visualEffects * 0.3 * 1.5).toFixed(1),
    },
    {
      label: '切题与创意',
      weight: '30%',
      raw: result.scores.creativity,
      weighted: (result.scores.creativity * 0.3 * 1.5).toFixed(1),
    },
    {
      label: '信息表达层次',
      weight: '20%',
      raw: result.scores.infoExpression,
      weighted: (result.scores.infoExpression * 0.2 * 1.5).toFixed(1),
    },
    {
      label: '构图与布局',
      weight: '20%',
      raw: result.scores.composition,
      weighted: (result.scores.composition * 0.2 * 1.5).toFixed(1),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Report Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-1.5">
            <span>评测报告</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatTimestamp(evaluatedAt)}</span>
            {modelUsed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{modelUsed}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            《{result.topic}》
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-200 hover:border-stone-300 rounded-lg transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-600" />
                <span>已复制报告</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>复制 Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-200 hover:border-stone-300 rounded-lg transition-colors cursor-pointer"
          >
            <Printer size={14} />
            <span>打印 / 存为 PDF</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-tsinghua-purple hover:bg-tsinghua-dark rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>评测下一张</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Report Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Artwork, Score Matrix, Radar */}
        <div className="lg:col-span-5 space-y-6">
          {/* Artwork Card */}
          <div className="bg-white border border-stone-200 rounded-xl p-4">
            <div className="aspect-[4/3] w-full bg-stone-100 rounded-lg overflow-hidden relative group">
              <img
                src={imageSrc}
                alt={`考卷作品：${result.topic}`}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="no-print absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-900/80 text-white rounded-lg opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ZoomIn size={13} />
                <span>放大看图</span>
              </button>
            </div>
          </div>

          {/* Score & Weighted Table Card */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
            <div className="flex items-end justify-between border-b border-stone-100 pb-5">
              <div>
                <div className="text-xs font-medium text-stone-500 mb-1">综合评定总分</div>
                <div
                  className={`text-5xl font-serif font-bold tabular-nums ${getScoreColor(
                    result.scores.total
                  )}`}
                >
                  {result.scores.total}
                  <span className="text-lg text-stone-400 font-normal ml-1.5">/ 150</span>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900">
                  <Award size={16} className="text-tsinghua-purple" />
                  <span>{getTierLabel(result.scores.total)}</span>
                </div>
              </div>
            </div>

            {/* Weighted Breakdown Table */}
            <table className="w-full text-xs">
              <thead>
                <tr className="text-stone-400 border-b border-stone-100">
                  <th className="text-left font-medium pb-2">评判维度</th>
                  <th className="text-right font-medium pb-2">权重</th>
                  <th className="text-right font-medium pb-2">单项分</th>
                  <th className="text-right font-medium pb-2">折算分</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {weightedRows.map((row) => (
                  <tr key={row.label} className="text-stone-700">
                    <td className="py-2.5 font-medium text-stone-900">{row.label}</td>
                    <td className="py-2.5 text-right text-stone-500 font-mono">{row.weight}</td>
                    <td className="py-2.5 text-right font-mono">{row.raw} / 100</td>
                    <td className="py-2.5 text-right font-mono font-semibold text-tsinghua-purple">
                      {row.weighted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Radar Visualization */}
            <div className="h-[260px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                  <PolarGrid stroke="#e7e5e4" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#44403c', fontSize: 12, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name="当前作品"
                    dataKey="score"
                    stroke="#660099"
                    strokeWidth={2}
                    fill="#660099"
                    fillOpacity={0.16}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Critique */}
        <div className="lg:col-span-7 space-y-6">
          {/* Summary */}
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900">综合定档评语</h2>
            <p className="text-stone-700 leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {result.summary}
            </p>
          </section>

          {/* 4-Dimension Critique Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DimensionCard
              title="画面效果"
              weight="30%"
              subtitle="色彩氛围 · 主体塑造"
              score={result.scores.visualEffects}
              content={result.analysis.visualEffectsComment}
              icon={<Palette size={17} />}
            />
            <DimensionCard
              title="切题与创意"
              weight="30%"
              subtitle="命题契合 · 交互逻辑"
              score={result.scores.creativity}
              content={result.analysis.creativityComment}
              icon={<Target size={17} />}
            />
            <DimensionCard
              title="信息表达层次"
              weight="20%"
              subtitle="信息层级 · 叙事清晰度"
              score={result.scores.infoExpression}
              content={result.analysis.infoExpressionComment}
              icon={<Layers size={17} />}
            />
            <DimensionCard
              title="构图与布局"
              weight="20%"
              subtitle="空间结构 · 视觉引导"
              score={result.scores.composition}
              content={result.analysis.compositionComment}
              icon={<Compass size={17} />}
            />
          </section>

          {/* Actionable Suggestions */}
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-serif font-bold text-stone-900">针对性修改建议</h2>
            <ol className="space-y-3.5">
              {result.suggestions.map((item, idx) => (
                <li key={idx} className="flex gap-3.5 items-start text-sm text-stone-700 leading-relaxed">
                  <span className="font-mono text-xs font-semibold text-tsinghua-purple bg-purple-50 border border-purple-200 rounded-md px-2 py-0.5 shrink-0 mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Comparison */}
          <section className="py-5 border-y border-stone-200 space-y-2">
            <h2 className="text-xs uppercase tracking-widest text-stone-500 font-medium">
              高分考卷对比参考
            </h2>
            <p className="text-stone-700 text-sm sm:text-base font-serif italic leading-relaxed">
              “{result.comparison}”
            </p>
          </section>
        </div>
      </div>

      {/* Artwork Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-stone-900/70 rounded-lg cursor-pointer"
            aria-label="关闭大图预览"
          >
            <X size={22} />
          </button>
          <img
            src={imageSrc}
            alt={`考卷放大图：${result.topic}`}
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

interface DimensionCardProps {
  title: string;
  weight: string;
  subtitle: string;
  score: number;
  content: string;
  icon: React.ReactNode;
}

const DimensionCard: React.FC<DimensionCardProps> = ({
  title,
  weight,
  subtitle,
  score,
  content,
  icon,
}) => (
  <div className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between space-y-3">
    <div>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
            <span className="text-tsinghua-purple">{icon}</span>
            <span>{title}</span>
            <span className="text-xs font-mono text-stone-400">{weight}</span>
          </div>
          <div className="text-xs text-stone-500 mt-0.5 pl-6">{subtitle}</div>
        </div>
        <div className="font-mono font-bold text-base text-stone-900 tabular-nums shrink-0">
          {score}
          <span className="text-xs font-normal text-stone-400 ml-0.5">/100</span>
        </div>
      </div>

      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-tsinghua-purple rounded-full"
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>

    <p className="text-sm text-stone-600 leading-relaxed">{content}</p>
  </div>
);