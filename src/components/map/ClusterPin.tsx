import { motion } from 'framer-motion';
import type { ThemeMode } from '@/types/domain';

interface ClusterPinProps {
  pointCount: number;
  theme: ThemeMode;
  onClick: () => void;
}

export function ClusterPin({ pointCount, theme, onClick }: ClusterPinProps) {
  const isDark = theme === 'dark';
  const sizeClass =
    pointCount >= 20 ? 'h-12 w-12 text-sm' : pointCount >= 8 ? 'h-11 w-11 text-sm' : 'h-10 w-10 text-xs';

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={`${pointCount} freelancers in this area. Click to zoom in.`}
      initial={false}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.07 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={`${sizeClass} flex cursor-pointer items-center justify-center rounded-full font-semibold tracking-tight select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 ${
        isDark
          ? 'bg-brand-accent-bright text-white ring-2 ring-brand-dark-bg shadow-[0_6px_18px_rgba(59,130,246,0.35)]'
          : 'bg-brand-primary text-white ring-2 ring-white shadow-[0_4px_14px_rgba(17,24,39,0.22)]'
      }`}
    >
      {pointCount}
    </motion.button>
  );
}
