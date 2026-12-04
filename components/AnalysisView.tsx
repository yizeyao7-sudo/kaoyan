import React, { useEffect, useState } from 'react';
import { Loader2, Check } from 'lucide-react';

interface AnalysisViewProps {
  imageSrc: string;
  topic?: string;
}

const STEPS = [
  '解析画面构图骨架与空间视点',
  '评估色彩冷暖关系与主体塑造体积感',
  '提取手绘交互逻辑与信息表达层级',
  '对照美院 150 分制标准生成定档评语',
];

export const AnalysisView: React.FC<AnalysisViewProps> = ({ imageSrc, topic }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 flex flex-col items-center">
      <div className="relative w-full max-w-md aspect-[4/3] bg-stone-900 rounded-xl overflow-hidden border border-stone-300 shadow-lg mb-8">
        <img
          src={imageSrc}
          alt="正在评判的考卷"
          className="w-full h-full object-contain opacity-65"
        />

        {/* Subtle scanning beam */}
        <div className="absolute top-0 left-0 w-full h-0.5 bg-tsinghua-light shadow-[0_0_12px_rgba(138,58,185,0.85)] animate-scan-beam" />
      </div>

      <div className="w-full max-w-md bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3 text-stone-900 border-b border-stone-100 pb-4">
          <Loader2 size={20} className="animate-spin text-tsinghua-purple shrink-0" />
          <div>
            <h2 className="font-serif text-base font-bold">
              正在进行美院级四维深度评判
            </h2>
            {topic && (
              <p className="text-xs text-stone-500 mt-0.5">当前命题：《{topic}》</p>
            )}
          </div>
        </div>

        <ul className="space-y-3">
          {STEPS.map((label, index) => {
            const done = index < step;
            const current = index === step;
            return (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
                    done
                      ? 'bg-emerald-100 text-emerald-700'
                      : current
                      ? 'bg-tsinghua-purple text-white'
                      : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {done ? <Check size={12} /> : index + 1}
                </span>
                <span
                  className={
                    current
                      ? 'text-stone-900 font-medium'
                      : done
                      ? 'text-stone-500'
                      : 'text-stone-400'
                  }
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
