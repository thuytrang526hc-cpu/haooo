import { Award, CheckCircle2, Home, Printer, RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import { ARENA_QUESTIONS, getRankInfo, getTotalScore } from '../../data/curriculum';
import { AppProgress, ScreenId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { CrystalBadge } from '../CrystalBadge';

interface CertificateScreenProps {
  progress: AppProgress;
  onSaveResultRecord: () => void;
  onResetAndReplay: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function CertificateScreen({
  progress,
  onSaveResultRecord,
  onResetAndReplay,
  onNavigate,
}: CertificateScreenProps) {
  const [savedNotice, setSavedNotice] = useState(false);

  const stats = getTotalScore(progress);
  const percent = Math.round((stats.total / stats.max) * 100);
  const rank = getRankInfo(percent);
  const displayName = progress.studentName || 'Nhà khoa học nhí Biệt đội Năng lượng';
  const displayClass = progress.studentClass ? `Lớp ${progress.studentClass}` : 'Lớp 4';

  // Determine personalized topics to review further
  const missedTopics = new Set<'light' | 'sound' | 'heat'>();
  ARENA_QUESTIONS.forEach((q) => {
    if (progress.arena.missedIds.includes(q.id)) {
      missedTopics.add(q.topic);
    }
  });
  if (!progress.light.unlocked) missedTopics.add('light');
  if (!progress.sound.unlocked) missedTopics.add('sound');
  if (!progress.heat.unlocked) missedTopics.add('heat');

  const reviewNotes: string[] = [];
  if (missedTopics.has('light')) {
    reviewNotes.push('Ánh sáng: phân biệt vật phát sáng và vật được chiếu sáng, sự tạo bóng và hướng bóng theo Mặt Trời.');
  }
  if (missedTopics.has('sound')) {
    reviewNotes.push('Âm thanh: sự rung động khi phát ra âm thanh, sự truyền âm và các biện pháp giảm ô nhiễm tiếng ồn.');
  }
  if (missedTopics.has('heat')) {
    reviewNotes.push('Nhiệt: chiều truyền nhiệt từ vật nóng hơn sang vật lạnh hơn và tính dẫn nhiệt của nhôm so với nhựa, gỗ.');
  }

  const handleSave = () => {
    soundEngine.playCorrect();
    onSaveResultRecord();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const handlePrint = () => {
    soundEngine.playClick();
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Celebration & Unified Crystals */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6 no-print">
        <div className="flex items-center justify-center gap-4 sm:gap-8">
          <CrystalBadge topic="light" unlocked={progress.light.unlocked} size="sm" label="Ánh sáng" />
          <CrystalBadge
            topic="unified"
            unlocked={stats.crystalsCount === 3}
            size="lg"
            label={stats.crystalsCount === 3 ? '3 Pha lê hợp nhất!' : 'Đang khôi phục'}
          />
          <CrystalBadge topic="sound" unlocked={progress.sound.unlocked} size="sm" label="Âm thanh" />
          <CrystalBadge topic="heat" unlocked={progress.heat.unlocked} size="sm" label="Nhiệt" />
        </div>

        <div className="space-y-2 max-w-2xl mx-auto">
          <div className="text-xs sm:text-sm font-bold text-amber-700">
            Màn hình 7 · Vinh danh Nhà khoa học nhí
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            {rank.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">{rank.description}</p>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-left">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">Tổng điểm</div>
            <div className="font-display text-2xl font-extrabold text-amber-600 tabular-nums mt-1">
              {stats.total}/{stats.max}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">Đấu trường đúng lần đầu</div>
            <div className="font-display text-2xl font-extrabold text-sky-600 tabular-nums mt-1">
              {progress.arena.firstTryCorrectIds.length}/12
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">Nhiệm vụ hoàn thành</div>
            <div className="font-display text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
              {stats.missionsCompleted}/{stats.totalMissions}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-500">Tỉ lệ đạt được</div>
            <div className="font-display text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
              {percent}%
            </div>
          </div>
        </div>

        {/* Personalized Review Advice */}
        <div className="text-left rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
          <h2 className="font-display font-bold text-base text-slate-900">
            Nội dung kiến thức cần ôn tập thêm
          </h2>
          {reviewNotes.length === 0 ? (
            <p className="text-sm text-emerald-800 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Em đã hoàn thành trọn vẹn cả 3 chủ đề Ánh sáng, Âm thanh và Nhiệt mà không bỏ sót nội dung nào!
              </span>
            </p>
          ) : (
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              {reviewNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Printable Electronic Certificate */}
      <section className="print-certificate bg-white rounded-3xl border-4 border-amber-400 p-6 sm:p-10 shadow-md relative overflow-hidden">
        <div className="border-2 border-dashed border-amber-300 rounded-2xl p-6 sm:p-10 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-amber-700 font-bold text-xs sm:text-sm tracking-wider uppercase">
            <Award className="w-5 h-5" />
            <span>Biệt đội nhí khám phá năng lượng · Khoa học lớp 4</span>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            CHỨNG NHẬN NHÀ KHOA HỌC NHÍ
          </h2>

          <div className="space-y-1">
            <div className="text-sm text-slate-500">Trân trọng trao tặng em</div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-sky-700">
              {displayName}
            </div>
            <div className="text-sm font-semibold text-slate-600">{displayClass}</div>
          </div>

          <p className="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed">
            Đã hoàn thành hành trình khám phá và ôn tập chủ đề Năng lượng – Khoa học lớp 4, đạt danh hiệu{' '}
            <strong className="text-slate-900">{rank.title}</strong> với tổng điểm{' '}
            <strong className="text-amber-700 tabular-nums">
              {stats.total}/{stats.max}
            </strong>
            .
          </p>

          {/* 3 Earned Badges */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-2">
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <CrystalBadge topic="light" unlocked={progress.light.unlocked} size="sm" label="Huy hiệu Ánh sáng" />
            </div>
            <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200">
              <CrystalBadge topic="sound" unlocked={progress.sound.unlocked} size="sm" label="Huy hiệu Âm thanh" />
            </div>
            <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200">
              <CrystalBadge topic="heat" unlocked={progress.heat.unlocked} size="sm" label="Huy hiệu Nhiệt" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 text-xs text-slate-500">
            <span>Ngày cấp: {new Date().toLocaleDateString('vi-VN')}</span>
            <span>Xác nhận bởi Robot Năng lượng ENER</span>
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 no-print">
        <button
          type="button"
          onClick={handlePrint}
          className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm shadow-[0_4px_0_#B45309] cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>In giấy chứng nhận</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-sm shadow-[0_4px_0_#0369A1] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Lưu kết quả</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onResetAndReplay();
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Chơi lại</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate('home');
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Quay về trang chủ</span>
        </button>
      </div>

      {savedNotice && (
        <div className="text-center text-sm font-semibold text-emerald-700 no-print">
          Đã lưu kết quả lượt học vào thiết bị! Giáo viên có thể xem hoặc xuất CSV trong Chế độ giáo viên.
        </div>
      )}
    </div>
  );
}
