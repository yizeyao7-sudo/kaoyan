import React from 'react';
import { Award, Compass, Layers, Palette, Sparkles } from 'lucide-react';

const TIERS = [
  {
    tier: '第一档 · 卓越',
    range: '138 – 150 分',
    subScore: '单项 ≥ 92',
    desc: '前 1% 顶尖考卷：命题切入角度极具独创性，交互叙事与视觉冲击力兼备，造型塑造、光影色调与版面节奏近乎完美。',
  },
  {
    tier: '第二档 · 优秀',
    range: '126 – 137 分',
    subScore: '单项 84 – 91',
    desc: '前 8% 冲刺高分卷：高度切题且立意鲜明，具备清晰的交互逻辑或游戏化叙事机制，色彩关系高级、主体塑造扎实。',
  },
  {
    tier: '第三档 · 良好',
    range: '114 – 125 分',
    subScore: '单项 76 – 83',
    desc: '审题准确，构图平衡且有主次视觉引导，技法稳健规范，信息层级表达清楚，但突破性创意或精细度仍有提升空间。',
  },
  {
    tier: '第四档 · 基本合格',
    range: '102 – 113 分',
    subScore: '单项 68 – 75',
    desc: '画面完整度达标、基本扣题，但容易流于考前班常规套路，创意较为保守或互动逻辑较薄弱，大多数普通习作处于此档。',
  },
  {
    tier: '第五档 · 待提升（不及格）',
    range: '≤ 101 分',
    subScore: '单项 ≤ 67',
    desc: '未完成、未上色草稿、明显跑题、缺乏信息交互设计逻辑，或造型透视与版式严重杂乱，需重点补强基础与审题。',
  },
];

const DIMENSIONS = [
  {
    title: '画面效果',
    weight: '30%',
    icon: <Palette size={18} />,
    points: [
      '整体色调统一性与冷暖对比节奏，是否具备第一眼的考场视觉抓力',
      '主体物造型准确度、体块感、质感刻画与光影明暗层次',
      '笔触控制、色彩纯灰搭配及细节收放能力',
    ],
  },
  {
    title: '切题与创意',
    weight: '30%',
    icon: <Sparkles size={18} />,
    points: [
      '紧扣考题核心语义，避免概念偷换或泛泛套用模板',
      '信息艺术设计核心：是否体现交互逻辑、反馈机制、装置或叙事趣味性',
      '立意新鲜感与跨学科联想能力，能否引发观者思考或互动共鸣',
    ],
  },
  {
    title: '信息表达层次',
    weight: '20%',
    icon: <Layers size={18} />,
    points: [
      '主视觉、辅助图表/界面、文字注释之间的信息优先级划分',
      '复杂概念的图形化转译能力（流程图、界面切片、分镜或结构剖面）',
      '阅读动线流畅，观者能在 5 秒内理解“画了什么、如何交互”',
    ],
  },
  {
    title: '构图与布局',
    weight: '20%',
    icon: <Compass size={18} />,
    points: [
      '画幅正负空间分配与疏密节奏，避免拥挤堆砌或边缘空洞',
      '透视关系与多视窗拼接秩序，引导视线自然聚焦至核心交互场景',
      '题注文字、图例说明与主体绘画的版式一体感',
    ],
  },
];

export const RubricGuide: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs uppercase tracking-widest text-stone-500 mb-2">
          Tsinghua Academy of Arts · Evaluation Rubric
        </p>
        <h2 className="text-3xl font-serif font-bold text-stone-900 mb-3">
          信息艺术设计方向 · 150 分制评判标准
        </h2>
        <p className="text-stone-600 max-w-3xl leading-relaxed">
          系统模拟清华美院信息艺术设计专业手绘考卷的严格阅卷逻辑：拒绝“虚高打分”，以“画面效果 30% + 切题与创意 30% + 信息表达层次 20% + 构图与布局 20%”四维加权折算至 150 分制。
        </p>
      </div>

      {/* Formula banner */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Award size={22} className="text-tsinghua-purple shrink-0" />
          <div>
            <div className="text-sm font-semibold text-stone-900">总分折算公式</div>
            <div className="text-xs text-stone-500">各维度按百分制打分后加权乘以 1.5 四舍五入</div>
          </div>
        </div>
        <div className="font-mono text-xs sm:text-sm bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-lg text-stone-800 tabular-nums">
          总分 = (画面×0.3 + 创意×0.3 + 信息×0.2 + 构图×0.2) × 1.5
        </div>
      </div>

      {/* Four Dimensions */}
      <section className="space-y-5">
        <h3 className="text-xl font-serif font-bold text-stone-900">01. 四维评分细则</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {DIMENSIONS.map((dim) => (
            <div
              key={dim.title}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5 text-stone-900 font-semibold">
                  <span className="text-tsinghua-purple">{dim.icon}</span>
                  <span>{dim.title}</span>
                </div>
                <span className="font-mono text-sm font-semibold text-tsinghua-purple tabular-nums">
                  权重 {dim.weight}
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-stone-600 leading-relaxed">
                {dim.points.map((pt, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs text-stone-400 mt-1 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Five Tiers */}
      <section className="space-y-5">
        <h3 className="text-xl font-serif font-bold text-stone-900">02. 五档阅卷分级参考</h3>
        <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-200 overflow-hidden">
          {TIERS.map((item) => (
            <div
              key={item.tier}
              className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
            >
              <div className="md:col-span-3">
                <div className="font-serif font-bold text-stone-900">{item.tier}</div>
                <div className="text-xs text-stone-500 font-mono mt-1 tabular-nums">
                  {item.range} · {item.subScore}
                </div>
              </div>
              <p className="md:col-span-9 text-sm text-stone-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
