import { CheckCircle2, Hand } from 'lucide-react';
import { useState } from 'react';
import { ENCOURAGE_FEEDBACK, POSITIVE_FEEDBACK, pickRandom } from '../data/curriculum';
import { soundEngine } from '../utils/soundEngine';

export interface SortItem {
  id: string;
  name: string;
  correctBucket: 'left' | 'right';
  hint: string;
}

interface SortingGameProps {
  title: string;
  instruction: string;
  leftBucketTitle: string;
  rightBucketTitle: string;
  accentTheme: 'amber' | 'orange';
  items: SortItem[];
  completed: boolean;
  onComplete: (firstTryScore: number) => void;
}

function MaterialIllustration({ id }: { id: string }) {
  if (id === 'glass') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="10" y="10" width="44" height="44" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
        <line x1="18" y1="22" x2="30" y2="14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <line x1="20" y1="34" x2="42" y2="18" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'book') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="12" y="10" width="40" height="44" rx="4" fill="#3B82F6" />
        <rect x="12" y="10" width="8" height="44" rx="2" fill="#1D4ED8" />
        <rect x="24" y="18" width="22" height="10" rx="2" fill="#FEF3C7" />
        <line x1="24" y1="36" x2="44" y2="36" stroke="#DBEAFE" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'pot') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="14" y="22" width="36" height="28" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
        <rect x="8" y="26" width="6" height="8" rx="2" fill="#334155" />
        <rect x="50" y="26" width="6" height="8" rx="2" fill="#334155" />
        <ellipse cx="32" cy="22" rx="18" ry="5" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
        <rect x="27" y="13" width="10" height="5" rx="2" fill="#334155" />
      </svg>
    );
  }
  // door
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
      <rect x="16" y="8" width="32" height="48" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
      <rect x="22" y="14" width="20" height="16" rx="2" fill="#D97706" />
      <rect x="22" y="34" width="20" height="16" rx="2" fill="#D97706" />
      <circle cx="42" cy="33" r="2.5" fill="#FDE68A" />
    </svg>
  );
}

export function SortingGame({
  title,
  instruction,
  leftBucketTitle,
  rightBucketTitle,
  accentTheme,
  items,
  completed,
  onComplete,
}: SortingGameProps) {
  const [placed, setPlaced] = useState<Record<string, 'left' | 'right'>>(() => {
    if (!completed) return {};
    const init: Record<string, 'left' | 'right'> = {};
    items.forEach((it) => {
      init[it.id] = it.correctBucket;
    });
    return init;
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<Record<string, boolean>>({});

  const remainingItems = items.filter((item) => !placed[item.id]);
  const leftItems = items.filter((item) => placed[item.id] === 'left');
  const rightItems = items.filter((item) => placed[item.id] === 'right');

  const tryPlaceItem = (itemId: string, bucket: 'left' | 'right') => {
    const item = items.find((i) => i.id === itemId);
    if (!item || placed[item.id]) return;

    if (item.correctBucket === bucket) {
      soundEngine.playCorrect();
      const nextPlaced = { ...placed, [item.id]: bucket };
      setPlaced(nextPlaced);
      setSelectedId(null);
      setDraggedId(null);
      setFeedback({
        text: `${pickRandom(POSITIVE_FEEDBACK)} ${item.hint}`,
        ok: true,
      });

      if (Object.keys(nextPlaced).length === items.length) {
        const cleanCount = items.filter((i) => !wrongAttempts[i.id]).length;
        const score = Math.round((cleanCount / items.length) * 15);
        onComplete(Math.max(5, score));
      }
    } else {
      soundEngine.playGentleHint();
      setWrongAttempts((prev) => ({ ...prev, [item.id]: true }));
      setFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Gợi ý: ${item.hint}`,
        ok: false,
      });
    }
  };

  const accentBg = accentTheme === 'amber' ? 'bg-amber-50 border-amber-200' : 'bg-orange-50 border-orange-200';
  const accentBtn = accentTheme === 'amber' ? 'border-amber-400 bg-amber-50' : 'border-orange-400 bg-orange-50';

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900">{title}</h3>
          <p className="text-sm sm:text-base text-slate-600 mt-1">{instruction}</p>
        </div>
        {Object.keys(placed).length === items.length && (
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
            <CheckCircle2 className="w-5 h-5" />
            <span>Đã hoàn thành</span>
          </div>
        )}
      </div>

      {/* Tap-to-select helper banner */}
      {remainingItems.length > 0 && (
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
          <Hand className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            {selectedId
              ? `Đang chọn "${items.find((i) => i.id === selectedId)?.name}". Hãy chạm vào một trong hai nhóm bên dưới để xếp vào!`
              : 'Kéo thả đồ vật vào nhóm bên dưới, hoặc chạm vào đồ vật rồi chạm vào nhóm.'}
          </span>
        </div>
      )}

      {/* Draggable / Tappable tray */}
      {remainingItems.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {remainingItems.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                draggable
                onDragStart={() => setDraggedId(item.id)}
                onDragEnd={() => setDraggedId(null)}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedId(isSelected ? null : item.id);
                }}
                className={`btn-3d flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 text-center cursor-grab active:cursor-grabbing transition-all ${
                  isSelected
                    ? `${accentBtn} ring-2 ring-sky-400`
                    : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                }`}
              >
                <MaterialIllustration id={item.id} />
                <span className="font-semibold text-sm text-slate-800">{item.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Two Classification Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(['left', 'right'] as const).map((side) => {
          const bucketTitle = side === 'left' ? leftBucketTitle : rightBucketTitle;
          const bucketItems = side === 'left' ? leftItems : rightItems;
          return (
            <div
              key={side}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedId) tryPlaceItem(draggedId, side);
              }}
              onClick={() => {
                if (selectedId) tryPlaceItem(selectedId, side);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && selectedId) {
                  e.preventDefault();
                  tryPlaceItem(selectedId, side);
                }
              }}
              className={`min-h-[168px] rounded-2xl border-2 border-dashed p-4 transition-colors flex flex-col ${
                selectedId
                  ? `${accentBg} cursor-pointer hover:brightness-95`
                  : 'border-slate-300 bg-slate-50/70'
              }`}
            >
              <div className="font-display font-bold text-base text-slate-900 mb-3 text-center">
                {bucketTitle}
              </div>

              {bucketItems.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs sm:text-sm text-slate-400 text-center">
                  Thả hoặc chạm để xếp đồ vật vào đây
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {bucketItems.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center gap-2.5 bg-white border border-emerald-200 rounded-xl p-2.5 shadow-sm"
                    >
                      <MaterialIllustration id={it.id} />
                      <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                        {it.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
