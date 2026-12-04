import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  AlertCircle,
  RotateCcw,
  RotateCw,
  ImagePlus,
  KeyRound,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import {
  PreparedImage,
  prepareImageForAnalysis,
  rotateImageDataUrl,
} from '../utils/imageUtils';
import { StrictnessLevel } from '../types';

interface UploadSectionProps {
  hasApiKey: boolean;
  activeModel: string;
  onOpenApiModal: () => void;
  onSubmitEvaluation: (payload: {
    imageDataUrl: string;
    topic: string;
    notes: string;
    strictness: StrictnessLevel;
  }) => void;
}

const PRESET_TOPICS = [
  '未来的沟通',
  '城市记忆',
  '时间折叠',
  '万物互联',
  '情绪容器',
];

export const UploadSection: React.FC<UploadSectionProps> = ({
  hasApiKey,
  activeModel,
  onOpenApiModal,
  onSubmitEvaluation,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [strictness, setStrictness] = useState<StrictnessLevel>('strict');
  const [preview, setPreview] = useState<PreparedImage | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('请上传图片格式文件（支持 JPG、PNG、WebP）');
      return;
    }

    setProcessingImage(true);
    try {
      const prepared = await prepareImageForAnalysis(file);
      setPreview(prepared);
    } catch (err) {
      setError(err instanceof Error ? err.message : '图片读取失败，请重试');
    } finally {
      setProcessingImage(false);
    }
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleRotate = async (degrees: 90 | -90) => {
    if (!preview) return;
    setProcessingImage(true);
    try {
      const rotated = await rotateImageDataUrl(preview.dataUrl, degrees);
      setPreview({
        ...preview,
        dataUrl: rotated.dataUrl,
        width: rotated.width,
        height: rotated.height,
        sizeKB: rotated.sizeKB,
      });
    } catch {
      setError('旋转图片失败，请重试');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleStartEvaluation = () => {
    if (!preview) {
      setError('请先上传需要评判的手绘考卷图片');
      return;
    }
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    onSubmitEvaluation({
      imageDataUrl: preview.dataUrl,
      topic: topic.trim(),
      notes: notes.trim(),
      strictness,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Editorial Hero Header */}
      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-stone-500 mb-3">
          Tsinghua Academy of Arts &amp; Design · Information Design Exam
        </p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 leading-tight text-balance mb-3">
          清华美院手绘信息方向考卷 · 智能评判工作台
        </h1>
        <p className="text-stone-600 leading-relaxed">
          模拟清华大学美术学院信息艺术设计方向 150 分制严格阅卷标准，从画面效果、切题与创意、信息表达层次与构图布局四个维度生成细致诊断报告。
        </p>
      </div>

      {/* Main Two-Column Evaluation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Artwork Upload / Preview Stage */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-white border border-stone-200 rounded-xl p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-stone-900">01. 上传手绘考卷画面</span>
              {preview && (
                <span className="text-xs font-mono text-stone-500 tabular-nums">
                  {preview.width} × {preview.height} · {preview.sizeKB} KB
                </span>
              )}
            </div>

            {!preview ? (
              <div
                className={`flex-1 min-h-[340px] border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                  dragActive
                    ? 'border-tsinghua-purple bg-purple-50/50'
                    : 'border-stone-300 bg-stone-50/60 hover:border-tsinghua-purple/60 hover:bg-stone-50'
                }`}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-14 h-14 mb-4 rounded-full bg-purple-100/80 text-tsinghua-purple flex items-center justify-center">
                  <Upload size={26} strokeWidth={1.6} />
                </div>
                <h2 className="text-lg font-serif font-bold text-stone-900 mb-2">
                  {processingImage ? '正在优化图片分辨率...' : '点击选择、拖拽或 Ctrl+V 粘贴考卷照片'}
                </h2>
                <p className="text-sm text-stone-500 max-w-sm leading-relaxed mb-5">
                  支持手机拍摄大图自动压缩处理（JPG / PNG / WebP），建议保持画幅完整、光线均匀。
                </p>
                <span className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-stone-300 rounded-lg text-stone-700 hover:border-tsinghua-purple hover:text-tsinghua-purple transition-colors">
                  <ImagePlus size={15} />
                  <span>浏览本地图片</span>
                </span>
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <div className="relative flex-1 min-h-[320px] bg-stone-100 border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={preview.dataUrl}
                    alt="待评测手绘考卷预览"
                    className="max-h-[420px] w-full object-contain"
                  />
                </div>

                {/* Image Toolbar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRotate(-90)}
                      disabled={processingImage}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      <span>左转 90°</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotate(90)}
                      disabled={processingImage}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCw size={13} />
                      <span>右转 90°</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-tsinghua-purple border border-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      更换图片
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(null);
                        setError(null);
                      }}
                      className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      aria-label="移除当前图片"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleChange}
            />

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Exam Context & Controls */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-white border border-stone-200 rounded-xl p-6 flex-1 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-900">02. 考题与补充信息</span>
                <span className="text-xs font-mono text-stone-500">{activeModel}</span>
              </div>

              {/* API Key Prompt Card if not configured */}
              {!hasApiKey && (
                <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-lg space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-tsinghua-purple">
                    <KeyRound size={16} />
                    <span>需先配置您的 Gemini API Key</span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    本工具为开源静态站，每位访问者需填入自己的 Gemini API Key（密钥仅存于本地浏览器，直连 Google API）。
                  </p>
                  <button
                    type="button"
                    onClick={onOpenApiModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-tsinghua-purple text-white rounded-lg hover:bg-tsinghua-dark transition-colors cursor-pointer"
                  >
                    <span>立即输入 API Key</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}

              {/* Topic Field */}
              <div className="space-y-2.5">
                <label htmlFor="exam-topic" className="block text-sm font-medium text-stone-800">
                  考试命题（可选，留空则由 AI 识图反推）
                </label>
                <input
                  id="exam-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="例如：未来的沟通、城市记忆、时间折叠..."
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-tsinghua-purple/30 focus:border-tsinghua-purple text-stone-900 placeholder-stone-400"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PRESET_TOPICS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTopic(preset)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                        topic === preset
                          ? 'bg-tsinghua-purple text-white border-tsinghua-purple'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Design Intent Notes */}
              <div className="space-y-2">
                <label htmlFor="exam-notes" className="block text-sm font-medium text-stone-800">
                  设计意图 / 考场说明（可选）
                </label>
                <textarea
                  id="exam-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="可补充说明您的交互机制构思、创作时长（如 3 小时速写）或希望重点诊断的环节..."
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-tsinghua-purple/30 focus:border-tsinghua-purple text-stone-900 placeholder-stone-400 resize-none"
                />
              </div>

              {/* Strictness Selector */}
              <div className="space-y-2">
                <span className="block text-sm font-medium text-stone-800">评判严格尺度</span>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setStrictness('strict')}
                    className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      strictness === 'strict'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    清华标准（严格压分）
                  </button>
                  <button
                    type="button"
                    onClick={() => setStrictness('ultra')}
                    className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      strictness === 'ultra'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    考场淘汰模式（极严）
                  </button>
                </div>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              <button
                type="button"
                onClick={handleStartEvaluation}
                disabled={!preview || processingImage}
                className="w-full py-3 px-5 bg-tsinghua-purple text-white text-sm font-semibold rounded-lg hover:bg-tsinghua-dark disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{hasApiKey ? '开始 AI 评判' : '配置 API Key 并开始评判'}</span>
                <ArrowRight size={16} />
              </button>
              <p className="text-xs text-stone-400 text-center">
                评测报告将在 5–15 秒内生成，并自动归档至本地历史记录
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Four-Column Rubric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { weight: '30%', title: '画面效果', detail: '色调氛围 · 主体塑造 · 光影体积' },
          { weight: '30%', title: '切题与创意', detail: '命题契合 · 交互机制 · 叙事趣味' },
          { weight: '20%', title: '信息表达', detail: '信息层级 · 图表转译 · 阅读动线' },
          { weight: '20%', title: '构图与布局', detail: '正负空间 · 透视秩序 · 版式引导' },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col justify-between"
          >
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm font-semibold text-stone-900">{item.title}</span>
              <span className="font-serif font-bold text-lg text-tsinghua-purple tabular-nums">
                {item.weight}
              </span>
            </div>
            <p className="text-xs text-stone-500">{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
};