import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface DrawerShellProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: ReactNode;
}

export function DrawerShell({
  open,
  onClose,
  ariaLabel,
  children,
}: DrawerShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-label={ariaLabel}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 flex flex-col bg-white md:inset-auto md:top-[72px] md:right-0 md:bottom-0 md:z-20 md:w-[480px] md:border-l md:border-brand-border md:shadow-[-8px_0_28px_rgba(17,24,39,0.06)] lg:w-[420px] dark:bg-brand-dark-bg md:dark:border-brand-border-dark md:dark:shadow-[-8px_0_28px_rgba(0,0,0,0.45)]"
        >
          {children}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
