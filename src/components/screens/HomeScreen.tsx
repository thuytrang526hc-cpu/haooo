import { Award, BookOpen, Compass, HelpCircle, Play, Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import {
  enerRobotImg,
  heatLabBannerImg,
  lightKingdomBannerImg,
  soundCityBannerImg,
} from '../../assets/images';
import { AppProgress, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { CrystalBadge } from '../CrystalBadge';
import { RobotEner } from '../RobotEner';

interface HomeScreenProps {
  progress: AppProgress;
  onUpdateStudent: (name: string, studentClass: string, reflection: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const REFLECTION_SUGGESTIONS = [
  'Em thích nhất thí nghiệm làm tan chảy nước đá bằng cốc nhôm và cốc nhựa!',
  'Em biết được Mặt Trời tự phát sáng và ánh sáng truyền theo đường thẳng.',
  'Em học được cách bảo vệ đôi tai và giảm ô nhiễm tiếng ồn bằng cách trồng cây xanh.',
];

export function HomeScreen({ progress, onUpdateStudent, onNavigate }: HomeScreenProps) {
  const [name, setName] = useState(progress.studentName);
  const [studentClass, setStudentClass] = useState(progress.studentClass);
  const [reflection, setReflection] = useState(progress.warmupReflection);
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handleSaveProfile = () => {
    soundEngine.playClick();
    onUpdateStudent(name.trim(), studentClass.trim(), reflection.trim());
    setReflectionSaved(true);
    setTimeout(() => setReflectionSaved(false), 3000);
  };

  const handleStart = (target: ScreenId) => {
    soundEngine.playClick();
    onUpdateStudent(name.trim(), studentClass.trim(), reflection.trim());
    onNavigate(target);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Hero Banner */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="text-sm font-semibold text-sky-700">
              Khoa học lớp 4 · Bài 14: Ôn tập chủ đề Năng lượng
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight">
              Biệt đội nhí khám phá năng lượng
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Khám phá khoa học – Chinh phục tri thức – Tỏa sáng mỗi ngày! Hãy cùng Robot ENER vượt qua các thí nghiệm tương tác để khôi phục ba viên pha lê Ánh sáng, Âm thanh và Nhiệt cho thành phố Năng Lượng.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleStart('mindmap')}
                className="btn-3d inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-base shadow-[0_4px_0_#B45309] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Bắt đầu hành trình</span>
              </button>

              <button
                type="button"
                onClick={() => handleStart('light')}
                className="btn-3d inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-base shadow-[0_4px_0_#0369A1] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="w-5 h-5" />
                <span>Thử thách khoa học</span>
              </button>
            </div>

            {/* Secondary Function Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleStart('mindmap')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>Ôn tập kiến thức</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowGuide(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-sky-600" />
                <span>Hướng dẫn</span>
              </button>

              <button
                type="button"
                onClick={() => handleStart('certificate')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Award className="w-4 h-4 text-orange-600" />
                <span>Kết quả của em</span>
              </button>
            </div>
          </div>

          {/* Right Hero Visual: Robot ENER & 3 Energy Crystals */}
          <div className="lg:col-span-5 flex flex-col items-center gap-5 bg-slate-50 rounded-3xl border border-slate-200 p-6">
            <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-3xl overflow-hidden border-2 border-sky-200 bg-white shadow-sm animate-float-slow">
              <img
                src={enerRobotImg}
                alt="Robot Năng lượng ENER đang vẫy tay chào"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="w-full grid grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleStart('light')}
                className="p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 transition-colors cursor-pointer"
              >
                <CrystalBadge
                  topic="light"
                  unlocked={progress.light.unlocked}
                  size="sm"
                  label="Ánh sáng"
                />
              </button>
              <button
                type="button"
                onClick={() => handleStart('sound')}
                className="p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-colors cursor-pointer"
              >
                <CrystalBadge
                  topic="sound"
                  unlocked={progress.sound.unlocked}
                  size="sm"
                  label="Âm thanh"
                />
              </button>
              <button
                type="button"
                onClick={() => handleStart('heat')}
                className="p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-orange-300 transition-colors cursor-pointer"
              >
                <CrystalBadge
                  topic="heat"
                  unlocked={progress.heat.unlocked}
                  size="sm"
                  label="Nhiệt"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Robot ENER Speech */}
      <RobotEner
        message="Xin chào các nhà khoa học nhí! Thành phố Năng Lượng đang cần sự giúp đỡ của các bạn. Hãy cùng mình khám phá những điều kỳ diệu của ánh sáng, âm thanh và nhiệt nhé!"
      />

      {/* Student Card + Warmup Question */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Student Identity (Optional, Privacy-Safe) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Thẻ thành viên Biệt đội
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Điền tên và lớp để in Giấy chứng nhận khi hoàn thành (không bắt buộc thông tin khác).
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="student-name" className="block text-sm font-semibold text-slate-700 mb-1">
                Họ và tên học sinh
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Minh An"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label htmlFor="student-class" className="block text-sm font-semibold text-slate-700 mb-1">
                Lớp
              </label>
              <input
                id="student-class"
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="Ví dụ: 4A"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveProfile}
              className="btn-3d w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-[0_3px_0_#334155] cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Lưu thông tin</span>
            </button>
          </div>
        </div>

        {/* Warmup Question */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Câu hỏi khởi động
              </h2>
              <p className="text-base font-semibold text-sky-800 mt-1">
                “Em đã học được những gì từ chủ đề Năng lượng? Điều gì làm em thích nhất?”
              </p>
            </div>
            <Sparkles className="w-6 h-6 text-amber-500 shrink-0" />
          </div>

          <textarea
            rows={3}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Nhập chia sẻ ngắn của em để kể với cô giáo và các bạn..."
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-slate-900 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500">Gợi ý nhanh (bấm để chọn):</div>
            <div className="flex flex-wrap gap-2">
              {REFLECTION_SUGGESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setReflection(item);
                  }}
                  className="text-left text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-200 text-slate-700 transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleSaveProfile}
              className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold shadow-[0_3px_0_#0369A1] cursor-pointer"
            >
              <span>Lưu chia sẻ</span>
            </button>
            {reflectionSaved && (
              <span className="text-sm font-semibold text-emerald-700">
                Đã lưu chia sẻ của em! Hãy tự tin kể với cả lớp nhé.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Quick World Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => handleStart('light')}
          className="group text-left bg-white rounded-3xl border border-slate-200 hover:border-amber-300 overflow-hidden shadow-sm transition-all cursor-pointer"
        >
          <div className="aspect-video w-full overflow-hidden bg-amber-100">
            <img
              src={lightKingdomBannerImg}
              alt="Vương quốc Ánh sáng"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="p-5">
            <div className="text-xs font-bold text-amber-700">Thử thách 1 · Pha lê Vàng cam</div>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
              Vương quốc Ánh sáng
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Phân loại vật truyền sáng, điều khiển sân khấu bóng rối và giải bí mật chiếc bóng ngôi nhà.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleStart('sound')}
          className="group text-left bg-white rounded-3xl border border-slate-200 hover:border-sky-300 overflow-hidden shadow-sm transition-all cursor-pointer"
        >
          <div className="aspect-video w-full overflow-hidden bg-sky-100">
            <img
              src={soundCityBannerImg}
              alt="Thành phố Âm thanh"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="p-5">
            <div className="text-xs font-bold text-sky-700">Thử thách 2 · Pha lê Xanh dương</div>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
              Thành phố Âm thanh
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Trở thành dũng sĩ bảo vệ đôi tai và khám phá sự rung động của ban nhạc khoa học.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleStart('heat')}
          className="group text-left bg-white rounded-3xl border border-slate-200 hover:border-orange-300 overflow-hidden shadow-sm transition-all cursor-pointer"
        >
          <div className="aspect-video w-full overflow-hidden bg-orange-100">
            <img
              src={heatLabBannerImg}
              alt="Phòng thí nghiệm Nhiệt"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="p-5">
            <div className="text-xs font-bold text-orange-700">Thử thách 3 · Pha lê Đỏ cam</div>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
              Phòng thí nghiệm Nhiệt
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Phân loại vật dẫn nhiệt và thực hành thí nghiệm ảo cuộc đua tan chảy giữa cốc nhôm và cốc nhựa.
            </p>
          </div>
        </button>
      </section>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Hướng dẫn hành trình khám phá
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Đóng hướng dẫn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-3 text-sm sm:text-base text-slate-700 list-decimal pl-5">
              <li>
                <strong>Bước 1 — Ôn tập Sơ đồ tư duy:</strong> Bấm vào từng nhánh Ánh sáng, Âm thanh, Nhiệt để nghe và đọc tóm tắt, sau đó kéo thả từ khóa để hoàn thành sơ đồ.
              </li>
              <li>
                <strong>Bước 2 — Chinh phục 3 viên pha lê:</strong> Tham gia các trò chơi phân loại, điều khiển sân khấu bóng, làm dịu tiếng ồn thành phố và thực hành thí nghiệm nước đá tan chảy.
              </li>
              <li>
                <strong>Bước 3 — Đấu trường tri thức:</strong> Trả lời 12 câu hỏi trắc nghiệm. Mỗi câu trả lời đúng ngay lần đầu được cộng 10 điểm!
              </li>
              <li>
                <strong>Bước 4 — Vinh danh:</strong> Nhận danh hiệu và in Giấy chứng nhận Nhà khoa học nhí của riêng em.
              </li>
            </ol>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="btn-3d px-5 py-2.5 rounded-xl bg-sky-600 text-white font-semibold text-sm shadow-[0_3px_0_#0369A1] cursor-pointer"
              >
                Đã hiểu, bắt đầu thôi!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
