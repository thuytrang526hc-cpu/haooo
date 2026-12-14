import { AlertTriangle, ArrowRight, CheckCircle2, Flame, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { heatLabBannerImg } from '../../assets/images';
import { ENCOURAGE_FEEDBACK, LAB_MATERIALS, POSITIVE_FEEDBACK, pickRandom } from '../../data/curriculum';
import { AppProgress, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { CrystalBadge } from '../CrystalBadge';
import { RobotEner } from '../RobotEner';
import { SortingGame } from '../SortingGame';

interface HeatLabScreenProps {
  progress: AppProgress;
  onCompleteSorting: (score: number) => void;
  onCompleteIceRace: (score: number) => void;
  onUnlockCrystal: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function HeatLabScreen({
  progress,
  onCompleteSorting,
  onCompleteIceRace,
  onUnlockCrystal,
  onNavigate,
}: HeatLabScreenProps) {
  // Virtual Lab steps:
  // 0: empty basin, 1: cups placed, 2: equal ice added, 3: hot water poured, 4: running race, 5: finished
  const [labStep, setLabStep] = useState<number>(progress.heat.iceRaceDone ? 5 : 0);
  const [elapsedSec, setElapsedSec] = useState<number>(progress.heat.iceRaceDone ? 10 : 0);

  // Melt percentages (0 to 100)
  const [alumMelt, setAlumMelt] = useState<number>(progress.heat.iceRaceDone ? 100 : 0);
  const [plasticMelt, setPlasticMelt] = useState<number>(progress.heat.iceRaceDone ? 38 : 0);

  // 3 Observation & Conclusion questions
  const [raceAnswers, setRaceAnswers] = useState<Record<string, boolean>>(
    progress.heat.iceRaceDone ? { r1: true, r2: true, r3: true } : {}
  );
  const [raceFeedback, setRaceFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [raceWrongOnce, setRaceWrongOnce] = useState(false);

  const sortingItems = LAB_MATERIALS.map((m) => ({
    id: m.id,
    name: m.name,
    correctBucket: m.heatGroup === 'good' ? ('left' as const) : ('right' as const),
    hint: m.hintHeat,
  }));

  const checkUnlock = (sDone: boolean, iDone: boolean) => {
    if (sDone && iDone && !progress.heat.unlocked) {
      soundEngine.playCrystalUnlock();
      onUnlockCrystal();
    }
  };

  useEffect(() => {
    if (labStep !== 4) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = +(prev + 0.2).toFixed(1);
        const alumProgress = Math.min(100, Math.round((next / 6) * 100));
        const plasticProgress = Math.min(38, Math.round((next / 10) * 38));
        setAlumMelt(alumProgress);
        setPlasticMelt(plasticProgress);

        if (next >= 10) {
          clearInterval(timer);
          setLabStep(5);
          soundEngine.playCorrect();
          return 10;
        }
        return next;
      });
    }, 200);

    return () => clearInterval(timer);
  }, [labStep]);

  const handleRestartLab = () => {
    soundEngine.playClick();
    setLabStep(0);
    setElapsedSec(0);
    setAlumMelt(0);
    setPlasticMelt(0);
  };

  const handleRaceQuestion = (qId: string, ok: boolean, explain: string) => {
    if (ok) {
      soundEngine.playCorrect();
      const next = { ...raceAnswers, [qId]: true };
      setRaceAnswers(next);
      setRaceFeedback({ text: `${pickRandom(POSITIVE_FEEDBACK)} ${explain}`, ok: true });
      if (Object.keys(next).length === 3 && !progress.heat.iceRaceDone) {
        const pts = raceWrongOnce ? 10 : 15;
        onCompleteIceRace(pts);
        checkUnlock(progress.heat.sortingDone, true);
      }
    } else {
      soundEngine.playGentleHint();
      setRaceWrongOnce(true);
      setRaceFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Hãy quan sát lượng nước đá còn lại trong Cốc nhôm và Cốc nhựa ở thí nghiệm trên nhé!`,
        ok: false,
      });
    }
  };

  const iceAlumScale = Math.max(0.05, 1 - alumMelt / 100);
  const icePlasticScale = Math.max(0.25, 1 - plasticMelt / 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Banner Header */}
      <section className="relative rounded-3xl overflow-hidden border border-orange-200 bg-orange-950 text-white shadow-sm">
        <img
          src={heatLabBannerImg}
          alt="Phòng thí nghiệm Nhiệt"
          referrerPolicy="no-referrer"
          className="w-full h-52 sm:h-64 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-orange-950/90 via-orange-950/65 to-transparent flex items-center">
          <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 w-full">
            <div className="max-w-xl space-y-2">
              <div className="text-xs sm:text-sm font-bold text-orange-300">
                Màn hình 5 · Thử thách 3
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
                Phòng thí nghiệm Nhiệt
              </h1>
              <p className="text-sm sm:text-base text-orange-100">
                Phân loại vật dẫn nhiệt và thực hành thí nghiệm ảo Cuộc đua tan chảy để khôi phục Viên pha lê Nhiệt!
              </p>
            </div>
            <div className="bg-white/95 text-slate-900 rounded-2xl p-3.5 shadow-md">
              <CrystalBadge
                topic="heat"
                unlocked={progress.heat.unlocked}
                size="sm"
                label={progress.heat.unlocked ? 'Đã khôi phục!' : 'Chưa mở khóa'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Game 1: Sorting Heat Conductors */}
      <SortingGame
        title="Trò chơi 1: Nhà khoa học phân loại"
        instruction="Hãy xếp 4 đồ vật sau vào hai nhóm: Vật dẫn nhiệt tốt và Vật dẫn nhiệt kém."
        leftBucketTitle="Vật dẫn nhiệt tốt"
        rightBucketTitle="Vật dẫn nhiệt kém"
        accentTheme="orange"
        items={sortingItems}
        completed={progress.heat.sortingDone}
        onComplete={(score) => {
          onCompleteSorting(score);
          checkUnlock(true, progress.heat.iceRaceDone);
        }}
      />

      {/* Virtual Experiment: Cuộc đua tan chảy */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Thí nghiệm ảo: Cuộc đua tan chảy
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Thực hiện lần lượt từng bước để so sánh tốc độ tan chảy của nước đá trong cốc nhôm và cốc nhựa khi đặt trong chậu nước nóng.
            </p>
          </div>
          {progress.heat.iceRaceDone && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <span>Đã hoàn thành</span>
            </div>
          )}
        </div>

        {/* Interactive Lab Bench + Step Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Lab Canvas */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between">
            <svg viewBox="0 0 600 280" className="w-full h-auto" role="img" aria-label="Thí nghiệm cốc nhôm và cốc nhựa">
              {/* Lab Table */}
              <rect x="20" y="236" width="560" height="18" rx="4" fill="#CBD5E1" />

              {/* Thermos on the right when not poured or pouring */}
              <g transform="translate(495, 76)">
                <rect x="0" y="20" width="48" height="104" rx="10" fill="#EA580C" stroke="#9A3412" strokeWidth="2" />
                <rect x="10" y="6" width="28" height="16" rx="4" fill="#334155" />
                <text x="24" y="142" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700">
                  Phích nước nóng
                </text>
              </g>

              {/* Basin (Chậu) */}
              <path
                d="M 85 110 L 445 110 L 420 236 L 110 236 Z"
                fill="#E0F2FE"
                fillOpacity="0.45"
                stroke="#0284C7"
                strokeWidth="3"
              />
              <text x="265" y="268" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700">
                Chậu thí nghiệm
              </text>

              {/* Hot water inside basin (step >= 3) */}
              {labStep >= 3 && (
                <g>
                  <path
                    d="M 96 164 L 434 164 L 420 235 L 110 235 Z"
                    fill="#FB923C"
                    fillOpacity="0.42"
                  />
                  {/* Thermometer reading */}
                  <g transform="translate(52, 86)">
                    <rect x="6" y="0" width="12" height="110" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                    <rect x="9" y="26" width="6" height="80" rx="3" fill="#EF4444" />
                    <circle cx="12" cy="108" r="9" fill="#EF4444" />
                    <text x="12" y="-8" textAnchor="middle" fill="#DC2626" fontSize="11" fontWeight="800">
                      75°C
                    </text>
                  </g>
                </g>
              )}

              {/* Aluminum Cup (Left, step >= 1) */}
              {labStep >= 1 && (
                <g transform="translate(145, 92)">
                  {/* Water from melted ice */}
                  {labStep >= 4 && alumMelt > 0 && (
                    <rect
                      x="6"
                      y={128 - (alumMelt / 100) * 44}
                      width="76"
                      height={(alumMelt / 100) * 44}
                      rx="4"
                      fill="#38BDF8"
                      opacity="0.7"
                    />
                  )}
                  {/* Aluminum Cup Body */}
                  <path
                    d="M 0 0 L 88 0 L 80 132 L 8 132 Z"
                    fill="#94A3B8"
                    fillOpacity="0.75"
                    stroke="#334155"
                    strokeWidth="2.5"
                  />
                  {/* Ice cube inside (step >= 2) */}
                  {labStep >= 2 && alumMelt < 100 && (
                    <g
                      transform={`translate(44, ${112 - 18 * iceAlumScale}) scale(${iceAlumScale})`}
                    >
                      <rect x="-20" y="-18" width="40" height="36" rx="6" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2" />
                      <line x1="-10" y1="-10" x2="6" y2="-10" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  )}
                  {/* Heat arrows flowing quickly into aluminum */}
                  {labStep >= 4 && (
                    <g fill="#DC2626">
                      <text x="-24" y="96" fontSize="14" fontWeight="800">→</text>
                      <text x="94" y="96" fontSize="14" fontWeight="800">←</text>
                    </g>
                  )}
                  <text x="44" y="-12" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">
                    Cốc nhôm
                  </text>
                </g>
              )}

              {/* Plastic Cup (Right, step >= 1) */}
              {labStep >= 1 && (
                <g transform="translate(295, 92)">
                  {/* Water from melted ice */}
                  {labStep >= 4 && plasticMelt > 0 && (
                    <rect
                      x="6"
                      y={128 - (plasticMelt / 100) * 44}
                      width="76"
                      height={(plasticMelt / 100) * 44}
                      rx="4"
                      fill="#38BDF8"
                      opacity="0.7"
                    />
                  )}
                  {/* Plastic Cup Body */}
                  <path
                    d="M 0 0 L 88 0 L 80 132 L 8 132 Z"
                    fill="#FDE68A"
                    fillOpacity="0.75"
                    stroke="#D97706"
                    strokeWidth="2.5"
                  />
                  {/* Ice cube inside (step >= 2) */}
                  {labStep >= 2 && (
                    <g
                      transform={`translate(44, ${112 - 18 * icePlasticScale}) scale(${icePlasticScale})`}
                    >
                      <rect x="-20" y="-18" width="40" height="36" rx="6" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2" />
                      <line x1="-10" y1="-10" x2="6" y2="-10" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  )}
                  <text x="44" y="-12" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">
                    Cốc nhựa
                  </text>
                </g>
              )}
            </svg>

            {/* Live Melting Telemetry Bar */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 text-xs sm:text-sm">
              <div className="bg-white rounded-xl border border-slate-200 px-3 py-2">
                <div className="text-slate-500">Cốc nhôm đã tan</div>
                <div className="font-display font-extrabold text-orange-600 tabular-nums text-base">
                  {alumMelt}%
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 px-3 py-2">
                <div className="text-slate-500">Cốc nhựa đã tan</div>
                <div className="font-display font-extrabold text-sky-600 tabular-nums text-base">
                  {plasticMelt}%
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 px-3 py-2">
                <div className="text-slate-500">Thời gian</div>
                <div className="font-display font-extrabold text-slate-900 tabular-nums text-base">
                  {elapsedSec.toFixed(1)} giây
                </div>
              </div>
            </div>
          </div>

          {/* Step-by-Step Interactive Controls */}
          <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-500">Các bước thực hành thí nghiệm</div>

              <button
                type="button"
                disabled={labStep >= 1}
                onClick={() => {
                  soundEngine.playClick();
                  setLabStep(1);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  labStep >= 1
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-orange-300 hover:bg-orange-50 text-slate-900 cursor-pointer shadow-xs'
                }`}
              >
                Bước 1: Đặt cốc nhôm và cốc nhựa vào chậu {labStep >= 1 ? '✓' : ''}
              </button>

              <button
                type="button"
                disabled={labStep !== 1}
                onClick={() => {
                  soundEngine.playClick();
                  setLabStep(2);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  labStep >= 2
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : labStep === 1
                      ? 'bg-white border-orange-300 hover:bg-orange-50 text-slate-900 cursor-pointer shadow-xs'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                Bước 2: Cho vào mỗi cốc 1 viên đá bằng nhau {labStep >= 2 ? '✓' : ''}
              </button>

              <button
                type="button"
                disabled={labStep !== 2}
                onClick={() => {
                  soundEngine.playClick();
                  setLabStep(3);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  labStep >= 3
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : labStep === 2
                      ? 'bg-white border-orange-300 hover:bg-orange-50 text-slate-900 cursor-pointer shadow-xs'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                Bước 3: Rót nước nóng từ phích vào chậu {labStep >= 3 ? '✓' : ''}
              </button>

              <button
                type="button"
                disabled={labStep !== 3}
                onClick={() => {
                  soundEngine.playClick();
                  setLabStep(4);
                }}
                className={`btn-3d w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-display font-bold text-sm transition-all ${
                  labStep === 3
                    ? 'bg-orange-600 hover:bg-orange-500 text-white shadow-[0_3px_0_#9A3412] cursor-pointer'
                    : labStep >= 4
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-400'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {labStep === 4
                    ? 'Đang quan sát thí nghiệm...'
                    : labStep === 5
                      ? 'Đã hoàn thành quan sát'
                      : 'Bước 4: Bắt đầu thí nghiệm'}
                </span>
              </button>

              {labStep >= 4 && (
                <button
                  type="button"
                  onClick={handleRestartLab}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thực hiện lại thí nghiệm</span>
                </button>
              )}
            </div>

            {/* Safety Warning */}
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2.5 text-xs text-amber-950 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Lưu ý an toàn:</strong> Khi thực hiện thí nghiệm thật với nước nóng, học sinh cần có sự hướng dẫn và giám sát của giáo viên hoặc người lớn.
              </div>
            </div>
          </div>
        </div>

        {/* 3 Conclusion Questions */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Flame className="w-4 h-4 text-orange-600" />
            <span>Bước 5: Trả lời câu hỏi và rút ra kết luận</span>
          </div>

          {[
            {
              id: 'r1',
              q: '1. Nước đá trong cốc nào tan nhanh hơn?',
              opts: [
                { id: 'a', text: 'Cốc nhôm tan nhanh hơn rõ rệt.', ok: true },
                { id: 'b', text: 'Cốc nhựa tan nhanh hơn.', ok: false },
                { id: 'c', text: 'Hai cốc tan nhanh bằng nhau.', ok: false },
              ],
              explain: 'Nước đá trong cốc nhôm tan hoàn toàn trước cốc nhựa!',
            },
            {
              id: 'r2',
              q: '2. Vật liệu nào dẫn nhiệt tốt hơn?',
              opts: [
                { id: 'a', text: 'Nhựa dẫn nhiệt tốt hơn.', ok: false },
                { id: 'b', text: 'Nhôm dẫn nhiệt tốt hơn.', ok: true },
                { id: 'c', text: 'Cả hai dẫn nhiệt kém như nhau.', ok: false },
              ],
              explain: 'Nhôm truyền nhiệt từ nước nóng vào viên đá nhanh hơn hẳn so với nhựa.',
            },
            {
              id: 'r3',
              q: '3. Qua thí nghiệm, em rút ra kết luận gì?',
              opts: [
                { id: 'a', text: 'Nhôm dẫn nhiệt tốt hơn nhựa.', ok: true },
                { id: 'b', text: 'Nhựa dẫn nhiệt tốt hơn nhôm.', ok: false },
                { id: 'c', text: 'Nước nóng không truyền nhiệt được.', ok: false },
              ],
              explain: 'Kết luận chính xác: Nhôm dẫn nhiệt tốt hơn nhựa!',
            },
          ].map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-sm sm:text-base text-slate-900">{item.q}</div>
                {raceAnswers[item.id] && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {item.opts.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleRaceQuestion(item.id, opt.ok, item.explain)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
                      raceAnswers[item.id] && opt.ok
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-orange-400'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {raceFeedback && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
                raceFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-sky-50 border-sky-200 text-sky-900'
              }`}
            >
              {raceFeedback.text}
            </div>
          )}
        </div>
      </section>

      <RobotEner
        message={
          progress.heat.unlocked
            ? 'Xuất sắc! Cả ba Viên pha lê Ánh sáng, Âm thanh và Nhiệt đã được khôi phục! Hãy bước vào Đấu trường Tri thức để tỏa sáng nào!'
            : 'Em hãy hoàn thành trò chơi phân loại và thí nghiệm Cuộc đua tan chảy để nhận Viên pha lê Nhiệt nhé!'
        }
        mood={progress.heat.unlocked ? 'celebrate' : 'happy'}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('arena');
          }}
          className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-base shadow-[0_4px_0_#334155] cursor-pointer"
        >
          <span>Vào Đấu trường Tri thức</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
