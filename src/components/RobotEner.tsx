import { Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { enerRobotImg } from '../assets/images';
import { speakVietnamese, stopSpeaking } from '../utils/soundEngine';

interface RobotEnerProps {
  message: string;
  mood?: 'happy' | 'hint' | 'celebrate';
  compact?: boolean;
}

export function RobotEner({ message, mood = 'happy', compact = false }: RobotEnerProps) {
  const [speaking, setSpeaking] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const ok = speakVietnamese(message);
    if (ok) {
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), Math.min(8000, Math.max(2500, message.length * 75)));
    }
  };

  const borderColor =
    mood === 'celebrate'
      ? 'border-amber-300 bg-amber-50/70'
      : mood === 'hint'
        ? 'border-sky-300 bg-sky-50/70'
        : 'border-slate-200 bg-white';

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 flex items-center gap-4 shadow-sm transition-colors ${borderColor}`}
    >
      <div
        className={`shrink-0 rounded-2xl overflow-hidden border border-sky-200 bg-sky-100 flex items-center justify-center ${
          compact ? 'w-14 h-14' : 'w-20 h-20 sm:w-24 sm:h-24'
        }`}
      >
        {!imgFailed ? (
          <img
            src={enerRobotImg}
            alt="Robot Năng lượng ENER"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 64 64" className="w-full h-full p-2 text-sky-600" aria-label="Robot ENER">
            <rect x="14" y="18" width="36" height="30" rx="10" fill="#0EA5E9" />
            <rect x="20" y="24" width="24" height="14" rx="5" fill="#0F172A" />
            <circle cx="27" cy="31" r="2.5" fill="#38BDF8" />
            <circle cx="37" cy="31" r="2.5" fill="#38BDF8" />
            <line x1="32" y1="8" x2="32" y2="18" stroke="#0284C7" strokeWidth="3" />
            <circle cx="32" cy="8" r="4" fill="#F59E0B" />
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-display font-bold text-sm text-sky-800">
            Robot ENER
          </span>
          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-700 bg-sky-100 hover:bg-sky-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Nghe Robot ENER đọc lời dẫn"
          >
            {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speaking ? 'Dừng đọc' : 'Nghe thuyết minh'}</span>
          </button>
        </div>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
