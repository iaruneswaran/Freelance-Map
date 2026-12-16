import { useState } from 'react';

const INITIAL_BG_PALETTE = [
  'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900',
  'bg-blue-700 text-white dark:bg-blue-500 dark:text-white',
  'bg-emerald-800 text-white dark:bg-emerald-500 dark:text-slate-950',
  'bg-amber-800 text-white dark:bg-amber-400 dark:text-slate-950',
  'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900',
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getToneIndex(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return sum % INITIAL_BG_PALETTE.length;
}

interface AvatarProps {
  name: string;
  src?: string;
  sizeClassName?: string;
  textClassName?: string;
}

export function Avatar({
  name,
  src,
  sizeClassName = 'h-10 w-10',
  textClassName = 'text-xs font-medium',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        draggable={false}
        className={`${sizeClassName} shrink-0 rounded-full object-cover select-none`}
      />
    );
  }

  const tone = INITIAL_BG_PALETTE[getToneIndex(name)];

  return (
    <div
      aria-label={name}
      className={`${sizeClassName} ${tone} ${textClassName} flex shrink-0 items-center justify-center rounded-full tracking-tight select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
