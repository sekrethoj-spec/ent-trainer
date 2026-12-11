import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  tone?: 'peach' | 'sage' | 'cocoa';
  height?: 'sm' | 'md';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  tone = 'peach',
  height = 'md',
  className = '',
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  const trackColors = {
    peach: 'bg-peach-soft/60',
    sage: 'bg-sage-soft',
    cocoa: 'bg-cream-warm',
  };

  const fillColors = {
    peach: 'bg-linear-to-r from-peach to-peach-deep',
    sage: 'bg-sage',
    cocoa: 'bg-cocoa',
  };

  const heightCls = height === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${trackColors[tone]} ${heightCls} ${className}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${fillColors[tone]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};
