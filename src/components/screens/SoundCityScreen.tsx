import { ArrowRight, CheckCircle2, Music2, ShieldCheck, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { soundCityBannerImg } from '../../assets/images';
import {
  ENCOURAGE_FEEDBACK,
  NOISE_CITY_OPTIONS,
  POSITIVE_FEEDBACK,
  pickRandom,
} from '../../data/curriculum';
import { AppProgress, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { CrystalBadge } from '../CrystalBadge';
import { RobotEner } from '../RobotEner';

interface SoundCityScreenProps {
  progress: AppProgress;
  onCompleteNoiseCity: (score: number) => void;
  onCompleteBand: (score: number) => void;
  onUnlockCrystal: () => void;
  onNavigate: (screen: ScreenId) => void;
}

const BAND_QUESTIONS = [
  {
    id: 'q1',
    question: '1. Vật phát ra âm thanh có đặc điểm gì?',
    options: [
      { id: 'a', text: 'Vật đều rung động khi phát ra âm thanh.', ok: true },
      { id: 'b', text: 'Vật hoàn toàn đứng yên không chuyển động.', ok: false },
      { id: 'c', text: 'Vật luôn đổi sang màu đỏ.', ok: false },
    ],
    explain: 'Chính xác! Khi gõ trống, gảy đàn hay rung chuông, bộ phận phát ra âm thanh đều rung động.',
  },
  {
    id: 'q2',
    question: '2. Âm thanh có vai trò gì trong cuộc sống?',
    options: [
      { id: 'a', text: 'Chỉ để nghe nhạc lúc rảnh rỗi.', ok: false },
      {
        id: 'b',
        text: 'Giúp giao tiếp, học tập, thưởng thức âm nhạc và báo hiệu nguy hiểm.',
        ok: true,
      },
      { id: 'c', text: 'Giúp đun sôi nước nhanh hơn.', ok: false },
    ],
    explain: 'Tuyệt vời! Âm thanh rất quan trọng cho giao tiếp, học tập, giải trí và cảnh báo an toàn.',
  },
  {
    id: 'q3',
    question: '3. Em cần làm gì để bảo vệ đôi tai?',
    options: [
      { id: 'a', text: 'Mở tai nghe thật to mỗi ngày.', ok: false },
      {
        id: 'b',
        text: 'Tránh nơi tiếng ồn lớn kéo dài, giữ vệ sinh tai sạch sẽ và giảm âm lượng hợp lý.',
        ok: true,
      },
      { id: 'c', text: 'Đứng sát loa công suất lớn khi loa đang bật.', ok: false },
    ],
    explain: 'Xuất sắc! Hạn chế tiếng ồn lớn và giữ vệ sinh tai giúp đôi tai luôn khỏe mạnh.',
  },
];

export function SoundCityScreen({
  progress,
  onCompleteNoiseCity,
  onCompleteBand,
  onUnlockCrystal,
  onNavigate,
}: SoundCityScreenProps) {
  const [selectedActions, setSelectedActions] = useState<string[]>(
    progress.sound.noiseCityDone ? ['A', 'B', 'C', 'E'] : []
  );
  const [noiseFeedback, setNoiseFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [noiseWrongAttempt, setNoiseWrongAttempt] = useState(false);

  // Band state
  const [vibrating, setVibrating] = useState<'drum' | 'guitar' | 'bell' | null>(null);
  const [playedInstruments, setPlayedInstruments] = useState<string[]>(
    progress.sound.bandQuestionsDone ? ['drum', 'guitar', 'bell'] : []
  );
  const [bandAnswers, setBandAnswers] = useState<Record<string, boolean>>(
    progress.sound.bandQuestionsDone ? { q1: true, q2: true, q3: true } : {}
  );
  const [bandFeedback, setBandFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [bandWrongOnce, setBandWrongOnce] = useState(false);

  const correctCount = selectedActions.filter((id) => id !== 'D').length;
  const decibel = Math.max(42, 88 - correctCount * 11);

  const checkUnlock = (noiseDone: boolean, bandDone: boolean) => {
    if (noiseDone && bandDone && !progress.sound.unlocked) {
      soundEngine.playCrystalUnlock();
      onUnlockCrystal();
    }
  };

  const handleToggleNoiseOption = (id: 'A' | 'B' | 'C' | 'D' | 'E') => {
    const opt = NOISE_CITY_OPTIONS.find((o) => o.id === id);
    if (!opt) return;

    if (!opt.isCorrect) {
      soundEngine.playGentleHint();
      setNoiseWrongAttempt(true);
      setNoiseFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} ${opt.feedback}`,
        ok: false,
      });
      return;
    }

    if (selectedActions.includes(id)) return;
    soundEngine.playCorrect();
    const next = [...selectedActions, id];
    setSelectedActions(next);
    setNoiseFeedback({ text: opt.feedback, ok: true });

    if (next.length === 4 && !progress.sound.noiseCityDone) {
      const pts = noiseWrongAttempt ? 10 : 15;
      onCompleteNoiseCity(pts);
      checkUnlock(true, progress.sound.bandQuestionsDone);
    }
  };

  const triggerInstrument = (type: 'drum' | 'guitar' | 'bell') => {
    soundEngine.playInstrument(type);
    setVibrating(type);
    if (!playedInstruments.includes(type)) {
      setPlayedInstruments((prev) => [...prev, type]);
    }
    setTimeout(() => {
      setVibrating((cur) => (cur === type ? null : cur));
    }, 850);
  };

  const handleBandQuestion = (qId: string, ok: boolean, explain: string) => {
    if (ok) {
      soundEngine.playCorrect();
      const next = { ...bandAnswers, [qId]: true };
      setBandAnswers(next);
      setBandFeedback({ text: explain, ok: true });
      if (Object.keys(next).length === 3 && !progress.sound.bandQuestionsDone) {
        const pts = bandWrongOnce ? 10 : 15;
        onCompleteBand(pts);
        checkUnlock(progress.sound.noiseCityDone, true);
      }
    } else {
      soundEngine.playGentleHint();
      setBandWrongOnce(true);
      setBandFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Em hãy bấm thử các nhạc cụ bên trên và quan sát kỹ hiện tượng xảy ra nhé!`,
        ok: false,
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Banner Header */}
      <section className="relative rounded-3xl overflow-hidden border border-sky-200 bg-sky-950 text-white shadow-sm">
        <img
          src={soundCityBannerImg}
          alt="Thành phố Âm thanh"
          referrerPolicy="no-referrer"
          className="w-full h-52 sm:h-64 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-950/90 via-sky-950/65 to-transparent flex items-center">
          <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 w-full">
            <div className="max-w-xl space-y-2">
              <div className="text-xs sm:text-sm font-bold text-sky-300">
                Màn hình 4 · Thử thách 2
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
                Thành phố Âm thanh
              </h1>
              <p className="text-sm sm:text-base text-sky-100">
                Bảo vệ thành phố khỏi tiếng ồn và khám phá bí mật rung động của âm thanh để nhận Viên pha lê Âm thanh!
              </p>
            </div>
            <div className="bg-white/95 text-slate-900 rounded-2xl p-3.5 shadow-md">
              <CrystalBadge
                topic="sound"
                unlocked={progress.sound.unlocked}
                size="sm"
                label={progress.sound.unlocked ? 'Đã khôi phục!' : 'Chưa mở khóa'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Game 1: Dũng sĩ bảo vệ đôi tai */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Trò chơi 1: Dũng sĩ bảo vệ đôi tai
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Thành phố đang bị tiếng ồn làm phiền. Em hãy chọn TẤT CẢ những việc làm giúp giảm ô nhiễm tiếng ồn!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`tabular-nums text-sm font-bold ${
                decibel <= 50 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Độ ồn: {decibel} dB ({decibel <= 50 ? 'Yên tĩnh' : 'Cần giảm ồn'})
            </span>
            {progress.sound.noiseCityDone && (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
          </div>
        </div>

        {/* Interactive 3D-style City Visual */}
        <div className="rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-100 to-emerald-50 p-4">
          <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Bản đồ thành phố âm thanh">
            {/* Highway */}
            <rect x="0" y="152" width="640" height="44" fill="#475569" />
            <line x1="0" y1="174" x2="640" y2="174" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="16 14" />

            {/* Hospital */}
            <g transform="translate(36, 46)">
              <rect x="0" y="14" width="110" height="72" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
              <rect x="46" y="24" width="18" height="6" rx="1" fill="#EF4444" />
              <rect x="52" y="18" width="6" height="18" rx="1" fill="#EF4444" />
              <text x="55" y="76" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
                Bệnh viện
              </text>
            </g>

            {/* School */}
            <g transform="translate(185, 42)">
              <polygon points="-4,20 55,-6 114,20" fill="#F59E0B" />
              <rect x="4" y="20" width="102" height="70" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
              <text x="55" y="76" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="700">
                Trường học
              </text>
            </g>

            {/* House */}
            <g transform="translate(465, 46)">
              <polygon points="-4,24 55,-4 114,24" fill="#EA580C" />
              <rect x="4" y="24" width="102" height="66" rx="4" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
              {/* Happy resident face when quiet */}
              <circle cx="55" cy="52" r="11" fill="#FDE68A" />
              <circle cx="51" cy="50" r="1.4" fill="#0F172A" />
              <circle cx="59" cy="50" r="1.4" fill="#0F172A" />
              {decibel <= 55 ? (
                <path d="M50,55 Q55,60 60,55" fill="none" stroke="#0F172A" strokeWidth="1.6" />
              ) : (
                <circle cx="55" cy="56" r="2.2" fill="#0F172A" />
              )}
              <text x="55" y="82" textAnchor="middle" fill="#7C2D12" fontSize="11" fontWeight="700">
                Nhà ở
              </text>
            </g>

            {/* B: No-Honk Sign near Hospital & School */}
            {selectedActions.includes('B') && (
              <g transform="translate(154, 96)">
                <line x1="12" y1="12" x2="12" y2="42" stroke="#334155" strokeWidth="3" />
                <circle cx="12" cy="12" r="12" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
                <line x1="4" y1="4" x2="20" y2="20" stroke="#DC2626" strokeWidth="2.5" />
              </g>
            )}

            {/* C: Acoustic Barrier separating highway */}
            {selectedActions.includes('C') && (
              <g>
                <rect x="20" y="132" width="600" height="16" rx="3" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.5" />
                <text x="320" y="143" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
                  Tấm cách âm giảm tiếng ồn đường cao tốc
                </text>
              </g>
            )}

            {/* E: Green Trees around house */}
            {selectedActions.includes('E') && (
              <g>
                {[395, 428, 596].map((tx, idx) => (
                  <g key={idx} transform={`translate(${tx}, 74)`}>
                    <rect x="8" y="34" width="6" height="22" fill="#78350F" />
                    <circle cx="11" cy="24" r="18" fill="#16A34A" />
                    <circle cx="4" cy="30" r="12" fill="#22C55E" />
                    <circle cx="18" cy="30" r="12" fill="#22C55E" />
                  </g>
                ))}
              </g>
            )}

            {/* Car on Highway */}
            <g transform="translate(240, 154)">
              <rect x="0" y="8" width="56" height="18" rx="6" fill="#38BDF8" />
              <rect x="10" y="0" width="32" height="12" rx="4" fill="#BAE6FD" />
              <circle cx="12" cy="26" r="5" fill="#0F172A" />
              <circle cx="44" cy="26" r="5" fill="#0F172A" />
              {!selectedActions.includes('A') ? (
                <text x="-38" y="16" fill="#FCA5A5" fontSize="11" fontWeight="800">
                  BÙM BÙM!
                </text>
              ) : (
                <text x="-34" y="16" fill="#86EFAC" fontSize="10" fontWeight="700">
                  Êm ái
                </text>
              )}
            </g>
          </svg>
        </div>

        {/* Options A-E */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {NOISE_CITY_OPTIONS.map((opt) => {
            const isPicked = selectedActions.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleToggleNoiseOption(opt.id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                  isPicked
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 hover:border-sky-300 text-slate-800'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                    isPicked
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  {opt.id}
                </span>
                <span className="text-sm font-semibold leading-snug">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {noiseFeedback && (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm font-medium flex items-center gap-2 ${
              noiseFeedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>{noiseFeedback.text}</span>
          </div>
        )}
      </section>

      {/* Game 2: Ban nhạc khoa học */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Trò chơi 2: Ban nhạc khoa học
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Bấm vào từng nhạc cụ để nghe âm thanh và quan sát sự rung động khi vật phát ra âm thanh!
            </p>
          </div>
          {progress.sound.bandQuestionsDone && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <span>Đã hoàn thành</span>
            </div>
          )}
        </div>

        {/* 3 Interactive Vibrating Instruments */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Drum */}
          <button
            type="button"
            onClick={() => triggerInstrument('drum')}
            className="p-5 rounded-2xl border-2 border-sky-200 bg-sky-50/50 hover:bg-sky-50 flex flex-col items-center gap-3 cursor-pointer relative overflow-hidden"
          >
            <div className={`w-28 h-28 flex items-center justify-center ${vibrating === 'drum' ? 'animate-vibrate-drum' : ''}`}>
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {vibrating === 'drum' && (
                  <circle cx="50" cy="50" r="46" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="6 4" />
                )}
                <rect x="20" y="34" width="60" height="40" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
                <ellipse cx="50" cy="34" rx="30" ry="11" fill="#FEF3C7" stroke="#991B1B" strokeWidth="2.5" />
                <line x1="25" y1="16" x2="45" y2="32" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
                <line x1="75" y1="16" x2="55" y2="32" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>
            <div className="text-center">
              <div className="font-display font-bold text-base text-slate-900">Trống</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {vibrating === 'drum' ? 'Mặt trống đang rung động!' : 'Bấm để gõ trống'}
              </div>
            </div>
          </button>

          {/* Guitar */}
          <button
            type="button"
            onClick={() => triggerInstrument('guitar')}
            className="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/50 hover:bg-amber-50 flex flex-col items-center gap-3 cursor-pointer relative overflow-hidden"
          >
            <div className="w-28 h-28 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <ellipse cx="50" cy="60" rx="28" ry="26" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
                <rect x="44" y="8" width="12" height="38" rx="3" fill="#92400E" />
                <circle cx="50" cy="58" r="11" fill="#451A03" />
                <g className={vibrating === 'guitar' ? 'animate-vibrate-string' : ''}>
                  <line x1="47" y1="12" x2="47" y2="78" stroke="#FDE68A" strokeWidth="1.5" />
                  <line x1="50" y1="12" x2="50" y2="78" stroke="#FDE68A" strokeWidth="1.5" />
                  <line x1="53" y1="12" x2="53" y2="78" stroke="#FDE68A" strokeWidth="1.5" />
                </g>
              </svg>
            </div>
            <div className="text-center">
              <div className="font-display font-bold text-base text-slate-900">Đàn ghi-ta</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {vibrating === 'guitar' ? 'Dây đàn đang rung động!' : 'Bấm để gảy đàn'}
              </div>
            </div>
          </button>

          {/* Bell */}
          <button
            type="button"
            onClick={() => triggerInstrument('bell')}
            className="p-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 flex flex-col items-center gap-3 cursor-pointer relative overflow-hidden"
          >
            <div className={`w-28 h-28 flex items-center justify-center ${vibrating === 'bell' ? 'animate-bell-swing' : ''}`}>
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="18" r="5" fill="#B45309" />
                <path
                  d="M26,72 L74,72 L66,34 C64,22 36,22 34,34 Z"
                  fill="#FBBF24"
                  stroke="#B45309"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="50" cy="76" r="7" fill="#D97706" />
              </svg>
            </div>
            <div className="text-center">
              <div className="font-display font-bold text-base text-slate-900">Chuông đồng</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {vibrating === 'bell' ? 'Thành chuông đang rung động!' : 'Bấm để rung chuông'}
              </div>
            </div>
          </button>
        </div>

        {/* 3 Reinforcement Questions */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Music2 className="w-4 h-4 text-sky-600" />
            <span>Câu hỏi củng cố kiến thức Âm thanh</span>
          </div>

          {BAND_QUESTIONS.map((q) => (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-sm sm:text-base text-slate-900">{q.question}</div>
                {bandAnswers[q.id] && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {q.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleBandQuestion(q.id, opt.ok, q.explain)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
                      bandAnswers[q.id] && opt.ok
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {bandFeedback && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                bandFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-sky-50 border-sky-200 text-sky-900'
              }`}
            >
              <Volume2 className="w-5 h-5 shrink-0" />
              <span>{bandFeedback.text}</span>
            </div>
          )}
        </div>
      </section>

      <RobotEner
        message={
          progress.sound.unlocked
            ? 'Tuyệt vời! Viên pha lê Âm thanh đã được khôi phục và Thành phố Âm thanh đã trở nên thật dễ chịu!'
            : 'Hãy chọn các biện pháp giảm tiếng ồn và trả lời đủ 3 câu hỏi Ban nhạc khoa học để mở khóa Viên pha lê Âm thanh nhé!'
        }
        mood={progress.sound.unlocked ? 'celebrate' : 'happy'}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('heat');
          }}
          className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-display font-bold text-base shadow-[0_4px_0_#9A3412] cursor-pointer"
        >
          <span>Tiếp tục: Phòng thí nghiệm Nhiệt</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
