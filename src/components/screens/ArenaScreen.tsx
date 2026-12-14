import { ArrowRight, CheckCircle2, Clock, RefreshCw, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ARENA_QUESTIONS,
  ENCOURAGE_FEEDBACK,
  POSITIVE_FEEDBACK,
  pickRandom,
} from '../../data/curriculum';
import { AppProgress, ArenaQuestion, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { RobotEner } from '../RobotEner';

interface ArenaScreenProps {
  progress: AppProgress;
  onUpdateArena: (data: AppProgress['arena']) => void;
  onNavigate: (screen: ScreenId) => void;
}

interface ShuffledQuestion extends ArenaQuestion {
  shuffledOptions: { displayLabel: string; originalKey: string; text: string }[];
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledDeck(source: ArenaQuestion[]): ShuffledQuestion[] {
  const labels = ['A', 'B', 'C', 'D'];
  return shuffleArray(source).map((q) => {
    const opts = shuffleArray(q.options).map((o, idx) => ({
      displayLabel: labels[idx],
      originalKey: o.key,
      text: o.text,
    }));
    return { ...q, shuffledOptions: opts };
  });
}

export function ArenaScreen({ progress, onUpdateArena, onNavigate }: ArenaScreenProps) {
  const [deck, setDeck] = useState<ShuffledQuestion[]>(() => buildShuffledDeck(ARENA_QUESTIONS));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOriginalKey, setSelectedOriginalKey] = useState<string | null>(null);
  const [answeredFeedback, setAnsweredFeedback] = useState<{
    ok: boolean;
    message: string;
    explanation: string;
  } | null>(null);

  const [timerActive, setTimerActive] = useState<boolean>(progress.teacherSettings.timerEnabled);
  const [secondsLeft, setSecondsLeft] = useState<number>(progress.teacherSettings.timerSeconds);
  const [isRetryRound, setIsRetryRound] = useState(false);

  const currentQ = deck[currentIndex];
  const isFinished = currentIndex >= deck.length;

  const missedQuestions = useMemo(
    () => ARENA_QUESTIONS.filter((q) => progress.arena.missedIds.includes(q.id)),
    [progress.arena.missedIds]
  );

  useEffect(() => {
    setTimerActive(progress.teacherSettings.timerEnabled);
  }, [progress.teacherSettings.timerEnabled]);

  useEffect(() => {
    if (!timerActive || isFinished || answeredFeedback !== null) return;
    setSecondsLeft(progress.teacherSettings.timerSeconds);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerActive, currentIndex, isFinished, answeredFeedback, progress.teacherSettings.timerSeconds]);

  const handleSelectOption = (originalKey: string) => {
    if (!currentQ || answeredFeedback !== null) return;
    setSelectedOriginalKey(originalKey);
    const isCorrect = originalKey === currentQ.correctKey;

    const alreadyTriedBefore =
      progress.arena.answeredCorrectIds.includes(currentQ.id) ||
      progress.arena.missedIds.includes(currentQ.id);

    if (isCorrect) {
      soundEngine.playCorrect();
      const firstTry = !alreadyTriedBefore && !isRetryRound;
      const nextFirstTryIds =
        firstTry && !progress.arena.firstTryCorrectIds.includes(currentQ.id)
          ? [...progress.arena.firstTryCorrectIds, currentQ.id]
          : progress.arena.firstTryCorrectIds;
      const nextCorrectIds = progress.arena.answeredCorrectIds.includes(currentQ.id)
        ? progress.arena.answeredCorrectIds
        : [...progress.arena.answeredCorrectIds, currentQ.id];
      const nextMissed = progress.arena.missedIds.filter((id) => id !== currentQ.id);
      const nextScore = nextFirstTryIds.length * 10;

      onUpdateArena({
        completed: progress.arena.completed || currentIndex === deck.length - 1,
        score: nextScore,
        firstTryCorrectIds: nextFirstTryIds,
        answeredCorrectIds: nextCorrectIds,
        missedIds: nextMissed,
      });

      setAnsweredFeedback({
        ok: true,
        message: pickRandom(POSITIVE_FEEDBACK),
        explanation: currentQ.explanation,
      });
    } else {
      soundEngine.playGentleHint();
      const nextMissed = progress.arena.missedIds.includes(currentQ.id)
        ? progress.arena.missedIds
        : [...progress.arena.missedIds, currentQ.id];

      onUpdateArena({
        ...progress.arena,
        missedIds: nextMissed,
      });

      setAnsweredFeedback({
        ok: false,
        message: pickRandom(ENCOURAGE_FEEDBACK),
        explanation: currentQ.explanation,
      });
    }
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    setSelectedOriginalKey(null);
    setAnsweredFeedback(null);
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    if (nextIdx >= deck.length) {
      onUpdateArena({
        ...progress.arena,
        completed: true,
      });
    }
  };

  const handleRetryMissed = () => {
    soundEngine.playClick();
    if (missedQuestions.length === 0) return;
    setIsRetryRound(true);
    setDeck(buildShuffledDeck(missedQuestions));
    setCurrentIndex(0);
    setSelectedOriginalKey(null);
    setAnsweredFeedback(null);
  };

  const handleRestartFull = () => {
    soundEngine.playClick();
    setIsRetryRound(false);
    setDeck(buildShuffledDeck(ARENA_QUESTIONS));
    setCurrentIndex(0);
    setSelectedOriginalKey(null);
    setAnsweredFeedback(null);
    onUpdateArena({
      completed: false,
      score: 0,
      firstTryCorrectIds: [],
      answeredCorrectIds: [],
      missedIds: [],
    });
  };

  const progressPercent = isFinished
    ? 100
    : Math.round(((currentIndex + (answeredFeedback ? 1 : 0)) / deck.length) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Controls */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-sky-700">
              Màn hình 6 · Tổng hợp kiến thức (12 câu hỏi)
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Đấu trường Tri thức
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTimerActive((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                timerActive
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timerActive ? `Đếm giờ: ${secondsLeft}s` : 'Đồng hồ: Tắt'}</span>
            </button>

            <div className="text-sm font-bold text-slate-900 tabular-nums">
              Điểm: <span className="text-amber-600">{progress.arena.score}/120</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-slate-500">
            <span>
              {isFinished
                ? 'Đã hoàn thành lượt thi!'
                : `Câu ${currentIndex + 1} / ${deck.length}${isRetryRound ? ' (Làm lại câu chưa đúng)' : ''}`}
            </span>
            <span className="tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card or Completion Card */}
      {!isFinished && currentQ ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500">
              Chủ đề:{' '}
              {currentQ.topic === 'light'
                ? 'Ánh sáng'
                : currentQ.topic === 'sound'
                  ? 'Âm thanh'
                  : 'Nhiệt'}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {currentQ.question}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentQ.shuffledOptions.map((opt) => {
              const isSelected = selectedOriginalKey === opt.originalKey;
              const isCorrectOption = opt.originalKey === currentQ.correctKey;

              let btnClass =
                'bg-slate-50 border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-900';

              if (answeredFeedback !== null) {
                if (isCorrectOption) {
                  btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                } else if (isSelected) {
                  btnClass = 'bg-amber-50 border-amber-400 text-slate-900';
                } else {
                  btnClass = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
                }
              }

              return (
                <button
                  key={opt.originalKey}
                  type="button"
                  disabled={answeredFeedback !== null}
                  onClick={() => handleSelectOption(opt.originalKey)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${btnClass}`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                      answeredFeedback !== null && isCorrectOption
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-800'
                    }`}
                  >
                    {opt.displayLabel}
                  </span>
                  <span className="text-sm sm:text-base font-semibold">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Button */}
          {answeredFeedback && (
            <div className="space-y-4 pt-2">
              <div
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  answeredFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-sky-50 border-sky-200 text-sky-950'
                }`}
              >
                <div className="font-display font-bold text-base">
                  {answeredFeedback.message}
                </div>
                <p className="text-sm leading-relaxed">
                  <strong>Giải thích khoa học:</strong> {answeredFeedback.explanation}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-base shadow-[0_4px_0_#0369A1] cursor-pointer"
                >
                  <span>{currentIndex + 1 === deck.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Hoàn thành Đấu trường Tri thức!
            </h2>
            <p className="text-base text-slate-600">
              Em đã trả lời đúng ngay lần đầu{' '}
              <strong className="text-slate-900 tabular-nums">
                {progress.arena.firstTryCorrectIds.length}/12
              </strong>{' '}
              câu hỏi và đạt{' '}
              <strong className="text-amber-600 tabular-nums">
                {progress.arena.score}/120 điểm
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {missedQuestions.length > 0 && (
              <button
                type="button"
                onClick={handleRetryMissed}
                className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-sm shadow-[0_4px_0_#0369A1] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Làm lại {missedQuestions.length} câu chưa đúng</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRestartFull}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Thi lại từ đầu</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playCrystalUnlock();
                onNavigate('certificate');
              }}
              className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm shadow-[0_4px_0_#B45309] cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Đến màn hình Vinh danh</span>
            </button>
          </div>
        </div>
      )}

      <RobotEner
        message={
          isFinished
            ? 'Chúc mừng nhà khoa học nhí đã hoàn thành Đấu trường Tri thức! Hãy xem Giấy chứng nhận vinh danh của em nhé.'
            : 'Đọc kỹ câu hỏi và chọn đáp án chính xác nhất. Mỗi câu đúng ngay lần đầu được cộng 10 điểm. Không sao nếu chưa đúng, em luôn có cơ hội làm lại để hiểu sâu hơn!'
        }
        mood={isFinished ? 'celebrate' : 'happy'}
      />
    </div>
  );
}
