import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Flame, Hand, Sun, Volume2 } from 'lucide-react';
import { useState } from 'react';
import {
  ENCOURAGE_FEEDBACK,
  MINDMAP_BRANCHES,
  MINDMAP_KEYWORDS,
  MindMapKeyword,
  MindMapNode,
  POSITIVE_FEEDBACK,
  pickRandom,
} from '../../data/curriculum';
import { AppProgress, EnergyTopic, ScreenId } from '../../types';
import { soundEngine, speakVietnamese } from '../../utils/soundEngine';
import { RobotEner } from '../RobotEner';

interface MindMapScreenProps {
  progress: AppProgress;
  onViewNode: (nodeId: string) => void;
  onCompleteDragQuiz: (score: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

export function MindMapScreen({
  progress,
  onViewNode,
  onCompleteDragQuiz,
  onNavigate,
}: MindMapScreenProps) {
  const [expandedBranches, setExpandedBranches] = useState<Record<EnergyTopic, boolean>>({
    light: true,
    sound: true,
    heat: true,
  });

  const [activeNode, setActiveNode] = useState<MindMapNode>(MINDMAP_BRANCHES[0].nodes[0]);
  const [placedKeywords, setPlacedKeywords] = useState<Record<string, EnergyTopic>>(() => {
    if (!progress.mindmap.dragQuizDone) return {};
    const init: Record<string, EnergyTopic> = {};
    MINDMAP_KEYWORDS.forEach((kw) => {
      init[kw.id] = kw.targetBranch;
    });
    return init;
  });

  const [selectedKwId, setSelectedKwId] = useState<string | null>(null);
  const [draggedKwId, setDraggedKwId] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<Record<string, boolean>>({});

  const toggleBranch = (id: EnergyTopic) => {
    soundEngine.playClick();
    setExpandedBranches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (open: boolean) => {
    soundEngine.playClick();
    setExpandedBranches({ light: open, sound: open, heat: open });
  };

  const handleSelectNode = (node: MindMapNode) => {
    soundEngine.playClick();
    setActiveNode(node);
    onViewNode(node.id);
  };

  const remainingKeywords = MINDMAP_KEYWORDS.filter((kw) => !placedKeywords[kw.id]);

  const tryPlaceKeyword = (kwId: string, branch: EnergyTopic) => {
    const kw = MINDMAP_KEYWORDS.find((k) => k.id === kwId);
    if (!kw || placedKeywords[kw.id]) return;

    if (kw.targetBranch === branch) {
      soundEngine.playCorrect();
      const next = { ...placedKeywords, [kw.id]: branch };
      setPlacedKeywords(next);
      setSelectedKwId(null);
      setDraggedKwId(null);
      setQuizFeedback({
        text: `${pickRandom(POSITIVE_FEEDBACK)} Từ khóa "${kw.label}" thuộc nhánh ${
          branch === 'light' ? 'Ánh sáng' : branch === 'sound' ? 'Âm thanh' : 'Nhiệt'
        }!`,
        ok: true,
      });

      if (Object.keys(next).length === MINDMAP_KEYWORDS.length) {
        const cleanCount = MINDMAP_KEYWORDS.filter((k) => !wrongAttempts[k.id]).length;
        const finalScore = Math.max(10, Math.round((cleanCount / MINDMAP_KEYWORDS.length) * 20));
        onCompleteDragQuiz(finalScore);
      }
    } else {
      soundEngine.playGentleHint();
      setWrongAttempts((prev) => ({ ...prev, [kw.id]: true }));
      setQuizFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Hãy đọc lại xem từ khóa "${kw.label}" nói về Ánh sáng, Âm thanh hay Nhiệt nhé!`,
        ok: false,
      });
    }
  };

  const renderBranchIcon = (id: EnergyTopic) => {
    if (id === 'light') return <Sun className="w-5 h-5 text-amber-600" />;
    if (id === 'sound') return <Volume2 className="w-5 h-5 text-sky-600" />;
    return <Flame className="w-5 h-5 text-orange-600" />;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Expand/Collapse controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-sky-700">Màn hình 2 · Hệ thống hóa kiến thức</div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Sơ đồ tư duy: Chủ đề Năng lượng
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => expandAll(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            Mở rộng tất cả
          </button>
          <button
            type="button"
            onClick={() => expandAll(false)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            Thu gọn tất cả
          </button>
        </div>
      </div>

      {/* Central Node + 3 Branches Interactive Mind Map */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        {/* Center Hub */}
        <div className="flex justify-center">
          <div className="px-8 py-4 rounded-3xl bg-slate-900 text-white text-center shadow-md">
            <div className="text-xs font-medium text-sky-300">Chủ đề trung tâm</div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide mt-0.5">
              NĂNG LƯỢNG
            </div>
          </div>
        </div>

        {/* 3 Radiating Branches */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {MINDMAP_BRANCHES.map((branch) => {
            const isOpen = expandedBranches[branch.id];
            return (
              <div
                key={branch.id}
                style={{ backgroundColor: branch.bgTint, borderColor: branch.borderHex }}
                className="rounded-3xl border-2 p-4 sm:p-5 flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => toggleBranch(branch.id)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0">
                      {renderBranchIcon(branch.id)}
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-slate-900">
                        {branch.title}
                      </h2>
                      <p className="text-xs text-slate-600">{branch.subtitle}</p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-2 pt-1">
                    {branch.nodes.map((node) => {
                      const isSelected = activeNode.id === node.id;
                      const isViewed = progress.mindmap.viewedNodeIds.includes(node.id);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => handleSelectNode(node)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-white border-slate-900 text-slate-900 shadow-sm'
                              : 'bg-white/80 border-slate-200/80 text-slate-700 hover:bg-white'
                          }`}
                        >
                          <span className="leading-snug">{node.title}</span>
                          {isViewed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Node Detailed Explanation Panel */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <span className="text-xs font-bold text-slate-500">
                Kiến thức trọng tâm ·{' '}
                {activeNode.branch === 'light'
                  ? 'Ánh sáng'
                  : activeNode.branch === 'sound'
                    ? 'Âm thanh'
                    : 'Nhiệt'}
              </span>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {activeNode.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => speakVietnamese(activeNode.narration)}
              className="btn-3d inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs sm:text-sm font-semibold shadow-[0_3px_0_#0369A1] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Nghe giải thích</span>
            </button>
          </div>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
            {activeNode.summary}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-200">
            <div className="text-xs font-bold text-slate-500 mb-2">Ví dụ thực tế quanh em:</div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {activeNode.examples.map((ex, i) => (
                <li
                  key={i}
                  className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700"
                >
                  {ex}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Keyword Matching to Complete Mind Map */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Hoàn thành sơ đồ tư duy bằng từ khóa
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Kéo thả hoặc chạm để ghép 6 mảnh ghép kiến thức vào đúng nhánh Ánh sáng, Âm thanh hoặc Nhiệt.
            </p>
          </div>
          {progress.mindmap.dragQuizDone && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <span>Đã hoàn thành (+{progress.mindmap.score} điểm)</span>
            </span>
          )}
        </div>

        {remainingKeywords.length > 0 && (
          <>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              <Hand className="w-4 h-4 text-sky-600 shrink-0" />
              <span>
                {selectedKwId
                  ? `Đang chọn "${MINDMAP_KEYWORDS.find((k) => k.id === selectedKwId)?.label}". Hãy bấm vào nhánh phù hợp bên dưới!`
                  : 'Kéo từ khóa vào nhánh, hoặc bấm chọn một từ khóa rồi bấm vào nhánh tương ứng.'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {remainingKeywords.map((kw: MindMapKeyword) => {
                const isSelected = selectedKwId === kw.id;
                return (
                  <button
                    key={kw.id}
                    type="button"
                    draggable
                    onDragStart={() => setDraggedKwId(kw.id)}
                    onDragEnd={() => setDraggedKwId(null)}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedKwId(isSelected ? null : kw.id);
                    }}
                    className={`btn-3d px-4 py-2.5 rounded-2xl border-2 text-sm font-semibold cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-200'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
                    }`}
                  >
                    {kw.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MINDMAP_BRANCHES.map((branch) => {
            const placedList = MINDMAP_KEYWORDS.filter(
              (kw) => placedKeywords[kw.id] === branch.id
            );
            return (
              <div
                key={branch.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedKwId) tryPlaceKeyword(draggedKwId, branch.id);
                }}
                onClick={() => {
                  if (selectedKwId) tryPlaceKeyword(selectedKwId, branch.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && selectedKwId) {
                    e.preventDefault();
                    tryPlaceKeyword(selectedKwId, branch.id);
                  }
                }}
                style={{ backgroundColor: branch.bgTint, borderColor: branch.borderHex }}
                className={`min-h-[140px] rounded-2xl border-2 border-dashed p-4 flex flex-col gap-2 transition-all ${
                  selectedKwId ? 'cursor-pointer hover:brightness-95' : ''
                }`}
              >
                <div className="font-display font-bold text-base text-slate-900">
                  Nhánh: {branch.title}
                </div>
                {placedList.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-500 text-center">
                    Thả từ khóa về {branch.title.toLowerCase()} vào đây
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {placedList.map((kw) => (
                      <div
                        key={kw.id}
                        className="bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800"
                      >
                        {kw.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {quizFeedback && (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
              quizFeedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            {quizFeedback.text}
          </div>
        )}
      </section>

      <RobotEner
        message={
          progress.mindmap.dragQuizDone
            ? 'Tuyệt vời! Em đã hoàn thành sơ đồ tư duy chủ đề Năng lượng. Bây giờ hãy tiến vào Vương quốc Ánh sáng để giải cứu viên pha lê đầu tiên nhé!'
            : 'Em hãy bấm vào từng nhánh trên sơ đồ để ôn lại kiến thức và hoàn thành trò chơi ghép từ khóa trước khi lên đường nhé!'
        }
        mood={progress.mindmap.dragQuizDone ? 'celebrate' : 'happy'}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('light');
          }}
          className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-base shadow-[0_4px_0_#B45309] cursor-pointer"
        >
          <span>Tiếp tục: Vương quốc Ánh sáng</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
