import { Download, Monitor, RotateCcw, Timer, X } from 'lucide-react';
import { useState } from 'react';
import {
  ARENA_QUESTIONS,
  MINDMAP_BRANCHES,
  NOISE_CITY_OPTIONS,
  getRankInfo,
  getTotalScore,
} from '../../data/curriculum';
import { AppProgress, TeacherSettings } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface TeacherModeModalProps {
  open: boolean;
  progress: AppProgress;
  onClose: () => void;
  onUpdateSettings: (settings: TeacherSettings) => void;
  onResetAll: () => void;
}

export function TeacherModeModal({
  open,
  progress,
  onClose,
  onUpdateSettings,
  onResetAll,
}: TeacherModeModalProps) {
  const [tab, setTab] = useState<'controls' | 'answers' | 'results' | 'lesson'>('controls');

  if (!open) return null;

  const settings = progress.teacherSettings;
  const stats = getTotalScore(progress);
  const currentPercent = Math.round((stats.total / stats.max) * 100);
  const currentRank = getRankInfo(currentPercent);

  const toggleMission = (key: keyof TeacherSettings['enabledMissions']) => {
    soundEngine.playClick();
    onUpdateSettings({
      ...settings,
      enabledMissions: {
        ...settings.enabledMissions,
        [key]: !settings.enabledMissions[key],
      },
    });
  };

  const handleExportCSV = () => {
    soundEngine.playClick();
    const rows =
      progress.history.length > 0
        ? progress.history
        : [
            {
              id: 'current',
              studentName: progress.studentName || 'Học sinh trên thiết bị',
              studentClass: progress.studentClass || 'Lớp 4',
              totalScore: stats.total,
              arenaCorrectFirstTry: progress.arena.firstTryCorrectIds.length,
              arenaTotal: 12,
              crystalsCount: stats.crystalsCount,
              rankTitle: currentRank.title,
              completedAt: new Date().toLocaleString('vi-VN'),
            },
          ];

    const header = [
      'Họ và tên',
      'Lớp',
      'Tổng điểm (tối đa 240)',
      'Đấu trường đúng lần đầu',
      'Số pha lê (tối đa 3)',
      'Xếp loại',
      'Thời gian lưu',
    ];

    const csvLines = [
      header.join(','),
      ...rows.map((r) =>
        [
          `"${r.studentName.replace(/"/g, '""')}"`,
          `"${r.studentClass.replace(/"/g, '""')}"`,
          r.totalScore,
          `${r.arenaCorrectFirstTry}/${r.arenaTotal}`,
          `${r.crystalsCount}/3`,
          `"${r.rankTitle.replace(/"/g, '""')}"`,
          `"${r.completedAt}"`,
        ].join(',')
      ),
    ];

    // UTF-8 BOM for proper Vietnamese characters in Excel
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ket-qua-biet-doi-nang-luong.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 no-print">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Chế độ dành cho Giáo viên
            </h2>
            <p className="text-xs text-slate-500">
              Quản lý tiết dạy 35 phút · Đáp án chuẩn · Kết quả lưu cục bộ trên thiết bị
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
            aria-label="Đóng chế độ giáo viên"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
          {[
            { id: 'controls', label: 'Tổ chức lớp & Cài đặt' },
            { id: 'lesson', label: 'Xem trước nội dung bài học' },
            { id: 'answers', label: 'Đáp án & Giải thích' },
            { id: 'results', label: 'Kết quả & Xuất CSV' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab(t.id as typeof tab);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {tab === 'controls' && (
            <div className="space-y-6">
              {/* Teaching Modes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({
                      ...settings,
                      presentationMode: !settings.presentationMode,
                    });
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    settings.presentationMode
                      ? 'bg-sky-50 border-sky-500'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-sky-600" />
                      <span>Chế độ trình chiếu cả lớp</span>
                    </span>
                    <span className="text-xs font-bold text-sky-700">
                      {settings.presentationMode ? 'Đang Bật' : 'Cá nhân'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Tăng cỡ chữ và độ tương phản để học sinh dễ quan sát trên bảng tương tác thông minh hoặc máy chiếu.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateSettings({
                      ...settings,
                      timerEnabled: !settings.timerEnabled,
                    });
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    settings.timerEnabled
                      ? 'bg-amber-50 border-amber-500'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Timer className="w-4 h-4 text-amber-600" />
                      <span>Đồng hồ đếm ngược Đấu trường</span>
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      {settings.timerEnabled ? 'Đang Bật (20s)' : 'Đang Tắt'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Mặc định tắt để không gây áp lực thời gian cho học sinh tiểu học. Giáo viên có thể bật khi thi đua.
                  </p>
                </button>
              </div>

              {/* Select Active Missions */}
              <div className="space-y-3">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Lựa chọn nhiệm vụ muốn tổ chức trong tiết học
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {[
                    { key: 'mindmap', label: 'Sơ đồ tư duy tương tác' },
                    { key: 'light', label: 'Thử thách 1: Ánh sáng' },
                    { key: 'sound', label: 'Thử thách 2: Âm thanh' },
                    { key: 'heat', label: 'Thử thách 3: Nhiệt' },
                    { key: 'arena', label: 'Đấu trường Tri thức (12 câu)' },
                  ].map((m) => {
                    const active =
                      settings.enabledMissions[
                        m.key as keyof TeacherSettings['enabledMissions']
                      ];
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() =>
                          toggleMission(m.key as keyof TeacherSettings['enabledMissions'])
                        }
                        className={`px-4 py-3 rounded-xl border text-left text-sm font-semibold flex items-center justify-between cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <span>{m.label}</span>
                        <span>{active ? 'Bật' : 'Ẩn'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Standalone HTML Download */}
              {typeof window !== 'undefined' && window.location.protocol !== 'file:' && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-sky-950">
                      Tải phiên bản HTML độc lập (1 file duy nhất)
                    </div>
                    <div className="text-xs text-sky-800">
                      Gộp sẵn HTML, CSS, JavaScript và hình ảnh 3D vào một file index.html để chạy trực tiếp trên trình duyệt không cần mạng.
                    </div>
                  </div>
                  <a
                    href="/biet-doi-nhi-nang-luong.html"
                    download="index.html"
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-[0_3px_0_#0369A1] whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải index.html</span>
                  </a>
                </div>
              )}

              {/* Reset Session */}
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-rose-950">
                    Đặt lại tiến trình cho lượt chơi mới
                  </div>
                  <div className="text-xs text-rose-800">
                    Xóa điểm và trạng thái các thử thách hiện tại trên thiết bị để học sinh khác hoặc lớp mới trải nghiệm.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onResetAll();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đặt lại tiến trình</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'lesson' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-display font-bold text-base text-slate-900 mb-2">
                  Gợi ý tiến trình tiết dạy 35 phút (Bài 14 – Khoa học 4)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  {[
                    { act: 'Khởi động', content: 'Gặp Robot ENER', time: '3 phút' },
                    { act: 'Ôn tập', content: 'Sơ đồ tư duy', time: '5 phút' },
                    { act: 'Luyện tập', content: 'Chinh phục 3 pha lê', time: '15 phút' },
                    { act: 'Củng cố', content: 'Đấu trường 12 câu', time: '10 phút' },
                    { act: 'Đánh giá', content: 'Vinh danh & Chứng nhận', time: '2 phút' },
                  ].map((s, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3">
                      <div className="font-bold text-sky-700">{s.time}</div>
                      <div className="font-bold text-slate-900 mt-0.5">{s.act}</div>
                      <div className="text-slate-600">{s.content}</div>
                    </div>
                  ))}
                </div>
              </div>

              {MINDMAP_BRANCHES.map((branch) => (
                <div key={branch.id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                  <h4 className="font-display font-bold text-base text-slate-900">
                    Chủ đề: {branch.title}
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {branch.nodes.map((n) => (
                      <li key={n.id}>
                        <strong>{n.title}:</strong> {n.summary}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {tab === 'answers' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Đáp án các thử thách thực hành
                </h3>
                <p>
                  <strong>1. Vương quốc Ánh sáng:</strong> Cho ánh sáng truyền qua: Tấm kính trong. Cản sáng: Quyển sách, Xoong nhôm, Cánh cửa gỗ. Bóng rối nhỏ lại khi đưa con rối ra xa đèn, về gần màn chiếu. Buổi sáng Mặt Trời ở phía Đông nên bóng nhà đổ về phía Tây.
                </p>
                <p>
                  <strong>2. Thành phố Âm thanh:</strong> Các biện pháp giảm ồn đúng: {NOISE_CITY_OPTIONS.filter((o) => o.isCorrect).map((o) => o.id).join(', ')}. Vật phát âm thanh đều rung động.
                </p>
                <p>
                  <strong>3. Phòng thí nghiệm Nhiệt:</strong> Dẫn nhiệt tốt: Xoong nhôm. Dẫn nhiệt kém: Tấm kính trong, Quyển sách, Cánh cửa gỗ. Kết luận thí nghiệm: Nước đá trong cốc nhôm tan nhanh hơn vì nhôm dẫn nhiệt tốt hơn nhựa.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Đáp án 12 câu hỏi Đấu trường Tri thức
                </h3>
                {ARENA_QUESTIONS.map((q) => {
                  const ans = q.options.find((o) => o.key === q.correctKey);
                  return (
                    <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 text-sm space-y-1">
                      <div className="font-bold text-slate-900">
                        Câu {q.id}: {q.question}
                      </div>
                      <div className="text-emerald-700 font-semibold">
                        Đáp án đúng: {q.correctKey}. {ans?.text}
                      </div>
                      <div className="text-slate-600 text-xs">{q.explanation}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'results' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Kết quả học tập lưu trên thiết bị này
                  </h3>
                  <p className="text-xs text-slate-500">
                    Thông tin chỉ hiển thị trong chế độ giáo viên và không công khai giữa các học sinh.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-[0_3px_0_#047857] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Xuất kết quả CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Học sinh</th>
                      <th className="px-4 py-3 font-semibold">Lớp</th>
                      <th className="px-4 py-3 font-semibold">Tổng điểm</th>
                      <th className="px-4 py-3 font-semibold">Đấu trường</th>
                      <th className="px-4 py-3 font-semibold">Pha lê</th>
                      <th className="px-4 py-3 font-semibold">Xếp loại</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {/* Current live session row */}
                    <tr className="bg-sky-50/40">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {progress.studentName || 'Phiên hiện tại'}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{progress.studentClass || '—'}</td>
                      <td className="px-4 py-3 tabular-nums font-bold text-amber-700">
                        {stats.total}/{stats.max}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {progress.arena.firstTryCorrectIds.length}/12
                      </td>
                      <td className="px-4 py-3 tabular-nums">{stats.crystalsCount}/3</td>
                      <td className="px-4 py-3 text-slate-700">{currentRank.title}</td>
                    </tr>
                    {progress.history.map((rec) => (
                      <tr key={rec.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">{rec.studentName}</td>
                        <td className="px-4 py-3 text-slate-700">{rec.studentClass}</td>
                        <td className="px-4 py-3 tabular-nums font-bold text-amber-700">
                          {rec.totalScore}/240
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {rec.arenaCorrectFirstTry}/{rec.arenaTotal}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{rec.crystalsCount}/3</td>
                        <td className="px-4 py-3 text-slate-700">{rec.rankTitle}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
