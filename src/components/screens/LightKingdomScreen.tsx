import { ArrowRight, CheckCircle2, Compass, Lightbulb, Sun } from 'lucide-react';
import { useState } from 'react';
import { lightKingdomBannerImg } from '../../assets/images';
import { ENCOURAGE_FEEDBACK, LAB_MATERIALS, POSITIVE_FEEDBACK, pickRandom } from '../../data/curriculum';
import { AppProgress, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { CrystalBadge } from '../CrystalBadge';
import { RobotEner } from '../RobotEner';
import { SortingGame } from '../SortingGame';

interface LightKingdomScreenProps {
  progress: AppProgress;
  onCompleteSorting: (score: number) => void;
  onCompleteShadowStage: (score: number) => void;
  onCompleteHouseCompass: (score: number) => void;
  onUnlockCrystal: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function LightKingdomScreen({
  progress,
  onCompleteSorting,
  onCompleteShadowStage,
  onCompleteHouseCompass,
  onUnlockCrystal,
  onNavigate,
}: LightKingdomScreenProps) {
  // Game 2: Puppet Shadow Stage state
  const [puppetType, setPuppetType] = useState<'rabbit' | 'turtle'>('rabbit');
  // puppetPos: 20 = very close to lamp (huge shadow), 80 = close to screen (small shadow)
  const [puppetPos, setPuppetPos] = useState<number>(28);
  const [shadowAnswer, setShadowAnswer] = useState<string | null>(
    progress.light.shadowStageDone ? 'far' : null
  );
  const [shadowFeedback, setShadowFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [shadowWrongOnce, setShadowWrongOnce] = useState(false);

  // Game 3: House Shadow Compass state
  // sunTime: 0 = Morning (East), 50 = Noon (Overhead), 100 = Afternoon (West)
  const [sunTime, setSunTime] = useState<number>(10);
  const [compassAnswer, setCompassAnswer] = useState<string | null>(
    progress.light.houseCompassDone ? 'west' : null
  );
  const [compassFeedback, setCompassFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [compassWrongOnce, setCompassWrongOnce] = useState(false);

  const sortingItems = LAB_MATERIALS.map((m) => ({
    id: m.id,
    name: m.name,
    correctBucket: m.lightGroup === 'pass' ? ('left' as const) : ('right' as const),
    hint: m.hintLight,
  }));

  // Compute realistic geometric shadow projection
  // Lamp is at x=60, Screen is at x=540
  const lampX = 60;
  const screenX = 540;
  const puppetX = lampX + 70 + ((puppetPos - 15) / 70) * 350; // maps 15..85 to 130..480
  const distLampToScreen = screenX - lampX;
  const distLampToPuppet = Math.max(55, puppetX - lampX);
  const shadowRatio = Math.min(3.2, Math.max(1.1, distLampToScreen / distLampToPuppet));
  const shadowSizeCm = Math.round(14 * shadowRatio);

  const checkUnlock = (sDone: boolean, shDone: boolean, cDone: boolean) => {
    if (sDone && shDone && cDone && !progress.light.unlocked) {
      soundEngine.playCrystalUnlock();
      onUnlockCrystal();
    }
  };

  const handleShadowQuestion = (choice: string) => {
    setShadowAnswer(choice);
    if (choice === 'far') {
      soundEngine.playCorrect();
      setShadowFeedback({
        text: `${pickRandom(POSITIVE_FEEDBACK)} Khi đưa con rối ra xa nguồn sáng và lại gần màn chiếu, bóng trên màn chiếu sẽ thu nhỏ lại rõ rệt!`,
        ok: true,
      });
      if (!progress.light.shadowStageDone) {
        const pts = shadowWrongOnce ? 8 : 15;
        onCompleteShadowStage(pts);
        checkUnlock(progress.light.sortingDone, true, progress.light.houseCompassDone);
      }
    } else {
      soundEngine.playGentleHint();
      setShadowWrongOnce(true);
      setShadowFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Em hãy thử kéo thanh trượt vị trí con rối về phía màn chiếu (bên phải) và quan sát kích thước bóng nhé!`,
        ok: false,
      });
    }
  };

  const handleCompassQuestion = (choice: string) => {
    setCompassAnswer(choice);
    if (choice === 'west') {
      soundEngine.playCorrect();
      setCompassFeedback({
        text: `${pickRandom(POSITIVE_FEEDBACK)} Buổi sáng Mặt Trời mọc ở phía Đông, ánh sáng chiếu từ Đông sang Tây nên bóng của ngôi nhà đổ về phía Tây!`,
        ok: true,
      });
      if (!progress.light.houseCompassDone) {
        const pts = compassWrongOnce ? 6 : 10;
        onCompleteHouseCompass(pts);
        checkUnlock(progress.light.sortingDone, progress.light.shadowStageDone, true);
      }
    } else {
      soundEngine.playGentleHint();
      setCompassWrongOnce(true);
      setCompassFeedback({
        text: `${pickRandom(ENCOURAGE_FEEDBACK)} Hãy kéo Mặt Trời về "Buổi sáng (Hướng Đông)" ở mô hình bên trên và xem bóng ngôi nhà đổ về hướng nào nhé!`,
        ok: false,
      });
    }
  };

  // Compute Sun coordinates and House Shadow direction
  // sunTime 0 = East (right side of compass diagram), 50 = overhead, 100 = West (left side)
  const angleRad = ((100 - sunTime) / 100) * Math.PI; // PI (left/west? Wait: East is right -> angle ~ 0.15 PI, West is left -> 0.85 PI)
  // Let's make East = Right (x=490), West = Left (x=70) so compass matches standard map: North Top, South Bottom, West Left, East Right!
  const sunAngle = (sunTime / 100) * Math.PI; // 0 = East (right), PI/2 = top (noon), PI = West (left)
  const sunCx = 280 + Math.cos(sunAngle) * 195;
  const sunCy = 190 - Math.sin(sunAngle) * 145;
  // Shadow vector points opposite to sun X offset
  const shadowOffsetX = -Math.cos(sunAngle) * 125;
  const shadowLabel =
    sunTime < 35
      ? 'Bóng đổ về hướng Tây (bên trái)'
      : sunTime > 65
        ? 'Bóng đổ về hướng Đông (bên phải)'
        : 'Bóng ngắn ngay quanh chân nhà';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Banner Header */}
      <section className="relative rounded-3xl overflow-hidden border border-amber-200 bg-amber-950 text-white shadow-sm">
        <img
          src={lightKingdomBannerImg}
          alt="Vương quốc Ánh sáng"
          referrerPolicy="no-referrer"
          className="w-full h-52 sm:h-64 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/90 via-amber-950/65 to-transparent flex items-center">
          <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 w-full">
            <div className="max-w-xl space-y-2">
              <div className="text-xs sm:text-sm font-bold text-amber-300">
                Màn hình 3 · Thử thách 1
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
                Vương quốc Ánh sáng
              </h1>
              <p className="text-sm sm:text-base text-amber-100">
                Hoàn thành cả 3 nhiệm vụ để thắp sáng và khôi phục Viên pha lê Ánh sáng!
              </p>
            </div>
            <div className="bg-white/95 text-slate-900 rounded-2xl p-3.5 shadow-md">
              <CrystalBadge
                topic="light"
                unlocked={progress.light.unlocked}
                size="sm"
                label={progress.light.unlocked ? 'Đã khôi phục!' : 'Chưa mở khóa'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Game 1: Sorting Game */}
      <SortingGame
        title="Trò chơi 1: Ai phân loại giỏi?"
        instruction="Hãy xếp 4 đồ vật sau vào đúng nhóm: Vật cho ánh sáng truyền qua và Vật cản ánh sáng."
        leftBucketTitle="Vật cho ánh sáng truyền qua"
        rightBucketTitle="Vật cản ánh sáng"
        accentTheme="amber"
        items={sortingItems}
        completed={progress.light.sortingDone}
        onComplete={(score) => {
          onCompleteSorting(score);
          checkUnlock(true, progress.light.shadowStageDone, progress.light.houseCompassDone);
        }}
      />

      {/* Game 2: Puppet Shadow Stage */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Trò chơi 2: Sân khấu bóng kỳ diệu
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Bạn An đang kể chuyện Rùa và Thỏ bằng rối bóng. Hãy kéo thanh trượt để di chuyển con rối và quan sát kích thước bóng trên màn chiếu!
            </p>
          </div>
          {progress.light.shadowStageDone && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <span>Đã hoàn thành</span>
            </div>
          )}
        </div>

        {/* Two-zone simulation: Stage + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive SVG Shadow Stage */}
          <div className="lg:col-span-8 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
            <svg viewBox="0 0 600 280" className="w-full h-auto" role="img" aria-label="Mô phỏng sân khấu bóng con rối">
              <defs>
                <linearGradient id="lightBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#FDE047" stopOpacity="0.08" />
                </linearGradient>
              </defs>

              {/* Stage Floor */}
              <rect x="20" y="232" width="560" height="16" rx="4" fill="#334155" />

              {/* Projection Screen (fixed right) */}
              <rect x={screenX} y="34" width="22" height="198" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
              <text x={screenX + 11} y="25" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="600">
                Màn chiếu
              </text>

              {/* Light Cone from Lamp through Puppet to Screen */}
              <polygon
                points={`${lampX + 20},140 ${screenX},${Math.max(36, 140 - 38 * shadowRatio)} ${screenX},${Math.min(230, 140 + 38 * shadowRatio)}`}
                fill="url(#lightBeam)"
              />

              {/* Flashlight / Lamp (fixed left) */}
              <g transform={`translate(${lampX - 24}, 122)`}>
                <rect x="0" y="8" width="32" height="20" rx="5" fill="#F59E0B" />
                <polygon points="32,6 46,0 46,36 32,30" fill="#FBBF24" />
                <rect x="44" y="2" width="4" height="32" rx="2" fill="#FEF08A" />
                <text x="20" y="54" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="600">
                  Đèn chiếu
                </text>
              </g>

              {/* Projected Shadow on Screen */}
              <g
                transform={`translate(${screenX + 3}, 140) scale(${shadowRatio * 0.65}, ${shadowRatio * 0.92})`}
                opacity="0.88"
              >
                {puppetType === 'rabbit' ? (
                  <g fill="#0F172A">
                    <ellipse cx="4" cy="12" rx="8" ry="18" />
                    <circle cx="4" cy="-8" r="9" />
                    <ellipse cx="1" cy="-24" rx="3" ry="11" />
                    <ellipse cx="7" cy="-24" rx="3" ry="11" />
                  </g>
                ) : (
                  <g fill="#0F172A">
                    <path d="M-8,12 C-8,-6 14,-6 14,12 Z" />
                    <circle cx="16" cy="6" r="5" />
                    <rect x="-5" y="12" width="5" height="8" rx="2" />
                    <rect x="6" y="12" width="5" height="8" rx="2" />
                  </g>
                )}
              </g>

              {/* Movable Puppet */}
              <g transform={`translate(${puppetX}, 140)`}>
                {/* Stick handle */}
                <line x1="0" y1="22" x2="0" y2="92" stroke="#94A3B8" strokeWidth="3" />
                {puppetType === 'rabbit' ? (
                  <g fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5">
                    <ellipse cx="0" cy="12" rx="11" ry="18" />
                    <circle cx="0" cy="-10" r="10" />
                    <ellipse cx="-4" cy="-27" rx="3.5" ry="12" />
                    <ellipse cx="4" cy="-27" rx="3.5" ry="12" />
                    <circle cx="4" cy="-12" r="1.8" fill="#0F172A" stroke="none" />
                  </g>
                ) : (
                  <g fill="#10B981" stroke="#D1FAE5" strokeWidth="1.5">
                    <path d="M-16,12 C-16,-10 16,-10 16,12 Z" />
                    <circle cx="20" cy="5" r="7" />
                    <rect x="-12" y="12" width="6" height="10" rx="2" />
                    <rect x="6" y="12" width="6" height="10" rx="2" />
                    <circle cx="22" cy="3" r="1.5" fill="#0F172A" stroke="none" />
                  </g>
                )}
                <text x="0" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                  Con rối ({puppetType === 'rabbit' ? 'Thỏ' : 'Rùa'})
                </text>
              </g>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs sm:text-sm text-slate-300">
              <span>Vị trí: {puppetPos < 42 ? 'Gần đèn' : puppetPos > 65 ? 'Gần màn chiếu' : 'Ở giữa'}</span>
              <span className="tabular-nums font-bold text-amber-300">
                Chiều cao bóng trên màn: ~{shadowSizeCm} cm
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-500 mb-2">Chọn nhân vật rối</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPuppetType('rabbit');
                    }}
                    className={`py-2 px-3 rounded-xl border text-sm font-semibold cursor-pointer ${
                      puppetType === 'rabbit'
                        ? 'bg-amber-500 text-slate-950 border-amber-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Con Thỏ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPuppetType('turtle');
                    }}
                    className={`py-2 px-3 rounded-xl border text-sm font-semibold cursor-pointer ${
                      puppetType === 'turtle'
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Con Rùa
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Di chuyển con rối</span>
                  <span className="tabular-nums text-amber-700">{puppetPos}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={puppetPos}
                  onChange={(e) => setPuppetPos(Number(e.target.value))}
                  aria-label="Thanh điều chỉnh vị trí con rối"
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>Gần đèn (Bóng to)</span>
                  <span>Gần màn (Bóng nhỏ)</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Quan sát:</strong> Khi giữ nguyên vị trí đèn và màn chiếu, càng đưa con rối lại gần màn chiếu (xa đèn) thì bóng càng nhỏ lại.
            </div>
          </div>
        </div>

        {/* Question for Game 2 */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="font-semibold text-slate-900 text-sm sm:text-base">
              Câu hỏi giúp bạn An: “Bóng của con rối trên màn hình quá lớn. Em hãy giúp bạn An làm cho bóng nhỏ hơn mà không thay màn hình.”
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {[
              { id: 'near', label: 'Đưa con rối lại thật gần đèn chiếu.' },
              {
                id: 'far',
                label: 'Di chuyển con rối ra xa đèn chiếu, về phía màn chiếu.',
              },
              { id: 'turnoff', label: 'Tắt đèn chiếu sáng đi hoàn toàn.' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleShadowQuestion(opt.id)}
                className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  shadowAnswer === opt.id
                    ? opt.id === 'far'
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-sky-100 text-sky-900 border-sky-400'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {shadowFeedback && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium ${
                shadowFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-white border-sky-200 text-sky-900'
              }`}
            >
              {shadowFeedback.text}
            </div>
          )}
        </div>
      </section>

      {/* Game 3: House Shadow Compass */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Trò chơi 3: Bí mật chiếc bóng
            </h3>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Ngôi nhà 3D quay mặt về hướng Nam. Hãy thay đổi vị trí Mặt Trời để quan sát hướng đổ bóng của ngôi nhà!
            </p>
          </div>
          {progress.light.houseCompassDone && (
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
              <span>Đã hoàn thành</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D-perspective House + Compass + Sun */}
          <div className="lg:col-span-7 rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-100 p-4 flex flex-col justify-between">
            <svg viewBox="0 0 560 280" className="w-full h-auto" role="img" aria-label="Mô hình 3D ngôi nhà và la bàn bốn hướng">
              {/* Sky Arc */}
              <path
                d="M 85 190 A 195 145 0 0 1 475 190"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="6 6"
                opacity="0.55"
              />

              {/* Ground Yard */}
              <ellipse cx="280" cy="218" rx="235" ry="44" fill="#86EFAC" stroke="#22C55E" strokeWidth="1.5" />

              {/* Compass Direction Labels on the ground */}
              <text x="280" y="186" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="800">
                BẮC
              </text>
              <text x="280" y="256" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="800">
                NAM (Mặt trước nhà)
              </text>
              <text x="72" y="222" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="800">
                TÂY
              </text>
              <text x="488" y="222" textAnchor="middle" fill="#065F46" fontSize="12" fontWeight="800">
                ĐÔNG
              </text>

              {/* Dynamic House Shadow Polygon */}
              <polygon
                points={`245,216 315,216 ${315 + shadowOffsetX},224 ${245 + shadowOffsetX},224`}
                fill="#0F172A"
                opacity="0.32"
              />

              {/* Light Ray from Sun to House */}
              <line
                x1={sunCx}
                y1={sunCy}
                x2="280"
                y2="185"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="5 5"
                opacity="0.6"
              />

              {/* 3D Isometric House facing South */}
              <g transform="translate(242, 148)">
                {/* Side Wall */}
                <polygon points="62,22 82,12 82,60 62,70" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
                {/* Front Wall facing South */}
                <rect x="0" y="22" width="62" height="48" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                {/* Front Door */}
                <rect x="23" y="42" width="16" height="28" rx="2" fill="#B45309" />
                {/* Window */}
                <rect x="7" y="34" width="11" height="11" rx="1" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1" />
                {/* Front Roof */}
                <polygon points="-4,22 31,-6 66,22" fill="#EA580C" stroke="#9A3412" strokeWidth="1.5" />
                {/* Side Roof */}
                <polygon points="31,-6 52,-14 86,12 66,22" fill="#C2410C" stroke="#9A3412" strokeWidth="1.5" />
              </g>

              {/* Sun */}
              <g transform={`translate(${sunCx}, ${sunCy})`}>
                <circle r="22" fill="#FDE047" opacity="0.45" />
                <circle r="15" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
              </g>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-700 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-700" />
                <span>{shadowLabel}</span>
              </span>
              <span className="text-amber-700">
                Mặt Trời: {sunTime < 35 ? 'Buổi sáng (Đông)' : sunTime > 65 ? 'Buổi chiều (Tây)' : 'Buổi trưa'}
              </span>
            </div>
          </div>

          {/* Controls + Question */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5">
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-500">Chọn thời điểm trong ngày</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Buổi sáng', val: 10 },
                  { label: 'Buổi trưa', val: 50 },
                  { label: 'Buổi chiều', val: 90 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSunTime(preset.val);
                    }}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      Math.abs(sunTime - preset.val) < 15
                        ? 'bg-amber-500 text-slate-950 border-amber-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={sunTime}
                  onChange={(e) => setSunTime(Number(e.target.value))}
                  aria-label="Thanh điều chỉnh vị trí Mặt Trời"
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200 p-4 space-y-3">
              <div className="flex items-start gap-2">
                <Sun className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="font-semibold text-sm text-slate-900">
                  “Buổi sáng trời nắng, bóng của ngôi nhà đổ về hướng nào? Vì sao?”
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'east', label: 'Hướng Đông' },
                  { id: 'west', label: 'Hướng Tây (vì Mặt Trời ở hướng Đông)' },
                  { id: 'north', label: 'Hướng Bắc' },
                  { id: 'south', label: 'Hướng Nam' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleCompassQuestion(opt.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      compassAnswer === opt.id
                        ? opt.id === 'west'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-sky-100 text-sky-900 border-sky-400'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {compassFeedback && (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                    compassFeedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-sky-50 border-sky-200 text-sky-900'
                  }`}
                >
                  {compassFeedback.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <RobotEner
        message={
          progress.light.unlocked
            ? 'Chúc mừng nhà khoa học nhí! Viên pha lê Ánh sáng đã sáng rực rỡ trở lại. Hãy tiến tới Thành phố Âm thanh nhé!'
            : 'Hoàn thành đủ 3 trò chơi ở Vương quốc Ánh sáng để nhận Viên pha lê Ánh sáng đầu tiên nào!'
        }
        mood={progress.light.unlocked ? 'celebrate' : 'happy'}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('sound');
          }}
          className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-base shadow-[0_4px_0_#0369A1] cursor-pointer"
        >
          <span>Tiếp tục: Thành phố Âm thanh</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
