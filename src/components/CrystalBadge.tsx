import { EnergyTopic } from '../types';

interface CrystalBadgeProps {
  topic: EnergyTopic | 'unified';
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function CrystalBadge({ topic, unlocked, size = 'md', label }: CrystalBadgeProps) {
  const dimensions = size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';

  const palettes: Record<
    EnergyTopic | 'unified',
    { primary: string; secondary: string; highlight: string; shadow: string; title: string }
  > = {
    light: {
      primary: '#F59E0B',
      secondary: '#D97706',
      highlight: '#FEF3C7',
      shadow: 'rgba(245, 158, 11, 0.45)',
      title: 'Pha lê Ánh sáng',
    },
    sound: {
      primary: '#0EA5E9',
      secondary: '#0369A1',
      highlight: '#E0F2FE',
      shadow: 'rgba(14, 165, 233, 0.45)',
      title: 'Pha lê Âm thanh',
    },
    heat: {
      primary: '#F97316',
      secondary: '#C2410C',
      highlight: '#FFEDD5',
      shadow: 'rgba(249, 115, 22, 0.45)',
      title: 'Pha lê Nhiệt',
    },
    unified: {
      primary: '#F59E0B',
      secondary: '#0284C7',
      highlight: '#FFF7ED',
      shadow: 'rgba(245, 158, 11, 0.5)',
      title: 'Trái tim Năng lượng',
    },
  };

  const p = palettes[topic];

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`${dimensions} relative flex items-center justify-center transition-transform duration-300 ${
          unlocked ? 'animate-crystal-glow scale-100' : 'opacity-45 grayscale'
        }`}
        aria-label={`${p.title} (${unlocked ? 'Đã khôi phục' : 'Chưa mở khóa'})`}
      >
        <svg viewBox="0 0 80 96" className="w-full h-full overflow-visible">
          {unlocked && (
            <ellipse cx="40" cy="86" rx="22" ry="6" fill={p.shadow} />
          )}
          {topic === 'unified' ? (
            <defs>
              <linearGradient id="unifiedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>
          ) : null}
          {/* Outer crystal facets */}
          <polygon
            points="40,4 68,26 62,68 40,86 18,68 12,26"
            fill={topic === 'unified' ? 'url(#unifiedGrad)' : p.primary}
            stroke={unlocked ? '#FFFFFF' : '#94A3B8'}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Left shadow facet */}
          <polygon
            points="40,4 12,26 18,68 40,86 40,44"
            fill={p.secondary}
            opacity="0.45"
          />
          {/* Top bright facet */}
          <polygon
            points="40,4 68,26 40,44 12,26"
            fill={p.highlight}
            opacity="0.55"
          />
          {/* Inner core shine */}
          <polygon
            points="40,22 52,36 40,62 28,36"
            fill="#FFFFFF"
            opacity={unlocked ? '0.65' : '0.25'}
          />
        </svg>
      </div>
      {label !== undefined && (
        <span
          className={`text-xs font-semibold text-center leading-tight ${
            unlocked ? 'text-slate-800' : 'text-slate-400'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
