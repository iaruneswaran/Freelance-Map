import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/common/Avatar';
import { useAppStore } from '@/store/useAppStore';
import type { Freelancer } from '@/types/domain';

interface AccountMenuProps {
  ownFreelancer?: Freelancer;
  onOpenAuth: () => void;
  onOpenEditor: (freelancerId?: string) => void;
  onOpenOwnProfile: (freelancer: Freelancer) => void;
  onSignOut: () => void;
}

export function AccountMenu({
  ownFreelancer,
  onOpenAuth,
  onOpenEditor,
  onOpenOwnProfile,
  onSignOut,
}: AccountMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const session = useAppStore((s) => s.session);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!session) {
    return (
      <button
        type="button"
        onClick={onOpenAuth}
        className="h-10 shrink-0 rounded-lg bg-brand-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent sm:px-4 dark:bg-white dark:text-brand-primary dark:hover:bg-gray-200"
      >
        Login
      </button>
    );
  }

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Account menu"
        className="flex h-10 items-center gap-2 rounded-lg border border-brand-border bg-white pl-1.5 pr-2.5 text-sm font-medium text-brand-primary transition-colors hover:bg-brand-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white dark:hover:bg-brand-dark-surface"
      >
        <Avatar
          name={ownFreelancer?.name ?? session.name}
          src={ownFreelancer?.avatarUrl}
          sizeClassName="h-7 w-7"
          textClassName="text-[11px] font-semibold"
        />
        <span className="hidden max-w-[100px] truncate md:inline">
          {ownFreelancer?.name ?? session.name}
        </span>
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-48 rounded-xl border border-brand-border bg-white p-1.5 shadow-lg dark:border-brand-border-dark dark:bg-brand-dark-surface"
        >
          {ownFreelancer ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenOwnProfile(ownFreelancer);
                }}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-brand-primary transition-colors hover:bg-brand-surface dark:text-white dark:hover:bg-brand-dark-bg"
              >
                View my profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenEditor(ownFreelancer.id);
                }}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-brand-primary transition-colors hover:bg-brand-surface dark:text-white dark:hover:bg-brand-dark-bg"
              >
                Edit profile
              </button>
            </>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenEditor();
              }}
              className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-brand-accent transition-colors hover:bg-brand-surface dark:text-brand-accent-bright dark:hover:bg-brand-dark-bg"
            >
              Create profile
            </button>
          )}

          <div className="my-1 border-t border-brand-border dark:border-brand-border-dark" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onSignOut();
            }}
            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-gray-600 transition-colors hover:bg-brand-surface dark:text-zinc-400 dark:hover:bg-brand-dark-bg"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
