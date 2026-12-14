import { Music, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { getTotalScore } from '../data/curriculum';
import { AppProgress, ScreenId } from '../types';

interface StatusToolbarProps {
  progress: AppProgress;
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onResetProgress: () => void;
}

export function StatusToolbar({
  progress,
  currentScreen,
  onNavigate,
  onToggleSfx,
  onToggleMusic,
  onResetProgress,
}: StatusToolbarProps) {
  const stats = getTotalScore(progress);
  const isChallenge =
    currentScreen === 'light' || currentScreen === 'sound' || currentScreen === 'heat';

  return (
    <div className="bg-slate-50 border-b border-slate-200 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Progress summary as clean unboxed metadata */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
          {progress.studentName ? (
            <>
              <span className="font-semibold text-slate-900">
                {progress.studentName}
                {progress.studentClass ? ` (${progress.studentClass})` : ''}
              </span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <span className="tabular-nums font-semibold text-amber-700">
            {stats.total}/{stats.max} điểm
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {stats.crystalsCount}/3 pha lê
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {stats.missionsCompleted}/{stats.totalMissions} nhiệm vụ
          </span>
        </div>

        {/* Center/Right: Challenge switcher when inside challenges + Audio controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isChallenge && (
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl mr-1">
              {progress.teacherSettings.enabledMissions.light && (
                <button
                  type="button"
                  onClick={() => onNavigate('light')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentScreen === 'light'
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1. Ánh sáng {progress.light.unlocked ? '★' : ''}
                </button>
              )}
              {progress.teacherSettings.enabledMissions.sound && (
                <button
                  type="button"
                  onClick={() => onNavigate('sound')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentScreen === 'sound'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2. Âm thanh {progress.sound.unlocked ? '★' : ''}
                </button>
              )}
              {progress.teacherSettings.enabledMissions.heat && (
                <button
                  type="button"
                  onClick={() => onNavigate('heat')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentScreen === 'heat'
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  3. Nhiệt {progress.heat.unlocked ? '★' : ''}
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSfx}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              progress.soundEnabled
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            }`}
            title="Bật hoặc tắt hiệu ứng âm thanh"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{progress.soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              progress.musicEnabled
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Bật hoặc tắt nhạc nền vui tươi"
          >
            <Music className="w-3.5 h-3.5" />
            <span>{progress.musicEnabled ? 'Nhạc nền: Bật' : 'Nhạc nền: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-rose-700 hover:border-rose-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Xóa dữ liệu và bắt đầu lại"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>
        </div>
      </div>
    </div>
  );
}
