import { SearchBar } from '@/components/header/SearchBar';
import { CitySelector } from '@/components/header/CitySelector';
import { ThemeToggle } from '@/components/header/ThemeToggle';
import { AccountMenu } from '@/components/header/AccountMenu';
import type { City, Freelancer } from '@/types/domain';

interface HeaderProps {
  cities: City[];
  allFreelancers: Freelancer[];
  filteredFreelancers: Freelancer[];
  ownFreelancer?: Freelancer;
  onLogoClick: () => void;
  onSelectCity: (city: City | null) => void;
  onJumpToMatch: (freelancer: Freelancer) => void;
  onOpenAuth: () => void;
  onOpenEditor: (freelancerId?: string) => void;
  onOpenOwnProfile: (freelancer: Freelancer) => void;
  onSignOut: () => void;
}

export function Header({
  cities,
  allFreelancers,
  filteredFreelancers,
  ownFreelancer,
  onLogoClick,
  onSelectCity,
  onJumpToMatch,
  onOpenAuth,
  onOpenEditor,
  onOpenOwnProfile,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-[72px] w-full border-b border-brand-border bg-white px-3 sm:px-6 lg:px-8 dark:border-brand-border-dark dark:bg-brand-dark-bg">
      <div className="mx-auto flex h-full w-full items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* 1. Logo */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
          aria-label="Pinwork Home"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-primary dark:bg-white"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-white dark:bg-brand-primary" />
          </span>
          <span className="hidden text-base font-semibold tracking-tight text-brand-primary sm:inline dark:text-white">
            Pinwork
          </span>
        </button>

        {/* 2. Search (+ anchored Filters popover) */}
        <SearchBar
          allFreelancers={allFreelancers}
          filteredFreelancers={filteredFreelancers}
          onJumpToMatch={onJumpToMatch}
        />

        {/* 3, 4, 5. City Selector, Theme Toggle, Login */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <CitySelector cities={cities} onSelectCity={onSelectCity} />
          <ThemeToggle />
          <AccountMenu
            ownFreelancer={ownFreelancer}
            onOpenAuth={onOpenAuth}
            onOpenEditor={onOpenEditor}
            onOpenOwnProfile={onOpenOwnProfile}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </header>
  );
}
