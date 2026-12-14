import { GraduationCap, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { ScreenId, TeacherSettings } from '../types';

interface TopNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onOpenTeacher: () => void;
  enabledMissions: TeacherSettings['enabledMissions'];
}

export function TopNav({
  currentScreen,
  onNavigate,
  onOpenTeacher,
  enabledMissions,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ScreenId; label: string; visible: boolean }[] = [
    { id: 'home', label: 'Trang chủ', visible: true },
    { id: 'mindmap', label: 'Sơ đồ tư duy', visible: enabledMissions.mindmap },
    { id: 'light', label: 'Thử thách', visible: enabledMissions.light || enabledMissions.sound || enabledMissions.heat },
    { id: 'arena', label: 'Đấu trường', visible: enabledMissions.arena },
    { id: 'certificate', label: 'Vinh danh', visible: true },
  ];

  const isChallengeActive =
    currentScreen === 'light' || currentScreen === 'sound' || currentScreen === 'heat';

  const handleNav = (id: ScreenId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-sky-700 transition-colors"
        >
          Biệt đội Năng lượng
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const active =
                item.id === 'light'
                  ? isChallengeActive
                  : currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </nav>

        {/* Zone 3: 1 Primary Action (Teacher Mode) + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenTeacher}
            className="btn-3d inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold shadow-[0_3px_0_#334155] hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Giáo viên</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Mở menu điều hướng"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const active =
                item.id === 'light'
                  ? isChallengeActive
                  : currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 text-sky-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </div>
      )}
    </header>
  );
}
