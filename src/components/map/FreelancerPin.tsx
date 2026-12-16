import { AnimatePresence, motion } from 'framer-motion';
import { Avatar } from '@/components/common/Avatar';
import type { Freelancer, ThemeMode } from '@/types/domain';

interface FreelancerPinProps {
  freelancer: Freelancer;
  isSelected: boolean;
  isHovered: boolean;
  theme: ThemeMode;
  onSelect: (freelancer: Freelancer) => void;
  onHoverChange: (id: string | null) => void;
}

export function FreelancerPin({
  freelancer,
  isSelected,
  isHovered,
  theme,
  onSelect,
  onHoverChange,
}: FreelancerPinProps) {
  const isDark = theme === 'dark';

  const ringClass = isSelected
    ? isDark
      ? 'ring-[2.5px] ring-brand-accent-bright shadow-[0_8px_24px_rgba(59,130,246,0.38)]'
      : 'ring-[2.5px] ring-brand-accent shadow-[0_8px_20px_rgba(37,99,235,0.28)]'
    : isDark
      ? 'ring-2 ring-brand-accent-bright/85 shadow-[0_4px_14px_rgba(0,0,0,0.55)]'
      : 'ring-2 ring-white shadow-[0_3px_10px_rgba(17,24,39,0.16)]';

  return (
    <div
      className="relative flex items-center justify-center"
      onMouseEnter={() => onHoverChange(freelancer.id)}
      onMouseLeave={() => onHoverChange(null)}
    >
      <AnimatePresence>
        {isHovered && !isSelected && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
            className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap rounded-md border border-brand-border bg-white px-2.5 py-1 text-xs font-medium text-brand-primary shadow-sm dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
          >
            {freelancer.name}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(freelancer);
        }}
        aria-label={`${freelancer.name}, ${freelancer.title} in ${freelancer.city}`}
        aria-pressed={isSelected}
        initial={false}
        animate={{
          scale: isSelected ? 1.16 : isHovered ? 1.07 : 1,
        }}
        transition={{
          scale: { duration: isSelected ? 0.15 : 0.1, ease: 'easeOut' },
        }}
        className={`group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 dark:bg-brand-dark-surface dark:focus-visible:ring-offset-brand-dark-bg ${ringClass}`}
      >
        <Avatar
          name={freelancer.name}
          src={freelancer.avatarUrl}
          sizeClassName="h-10 w-10"
          textClassName="text-xs font-semibold"
        />
      </motion.button>
    </div>
  );
}
