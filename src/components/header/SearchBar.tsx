import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type {
  AvailabilityStatus,
  ExperienceBand,
  Freelancer,
  WorkMode,
} from '@/types/domain';

interface SearchBarProps {
  allFreelancers: Freelancer[];
  filteredFreelancers: Freelancer[];
  onJumpToMatch: (freelancer: Freelancer) => void;
}

const EXPERIENCE_OPTIONS: { value: ExperienceBand; label: string }[] = [
  { value: '0-2', label: '0–2 yrs' },
  { value: '3-5', label: '3–5 yrs' },
  { value: '6-9', label: '6–9 yrs' },
  { value: '10+', label: '10+ yrs' },
];

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Available now',
  'Within 2 weeks',
  'Part-time',
  'Booked',
];

const WORK_MODE_OPTIONS: WorkMode[] = ['Remote', 'Onsite', 'Hybrid'];

export function SearchBar({
  allFreelancers,
  filteredFreelancers,
  onJumpToMatch,
}: SearchBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const filters = useAppStore((s) => s.filters);
  const setRoleFilter = useAppStore((s) => s.setRoleFilter);
  const toggleSkillFilter = useAppStore((s) => s.toggleSkillFilter);
  const setExperienceFilter = useAppStore((s) => s.setExperienceFilter);
  const setAvailabilityFilter = useAppStore((s) => s.setAvailabilityFilter);
  const toggleWorkModeFilter = useAppStore((s) => s.toggleWorkModeFilter);
  const clearFilters = useAppStore((s) => s.clearFilters);

  // Derive distinct roles & top skills directly from live community profiles
  const availableRoles = Array.from(
    new Set(allFreelancers.map((f) => f.role))
  ).sort();

  const skillCounts = new Map<string, number>();
  for (const f of allFreelancers) {
    for (const skill of f.skills) {
      skillCounts.set(skill, (skillCounts.get(skill) ?? 0) + 1);
    }
  }
  const topSkills = Array.from(skillCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 14)
    .map(([skill]) => skill);

  const hasActiveFilters =
    Boolean(filters.role) ||
    filters.skills.length > 0 ||
    Boolean(filters.experience) ||
    Boolean(filters.availability) ||
    filters.workModes.length > 0;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setFiltersOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFiltersOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Keyboard shortcut "/" focuses search cleanly when not typing in inputs
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredFreelancers.length > 0) {
      onJumpToMatch(filteredFreelancers[0]);
    }
  };

  return (
    <div ref={wrapperRef} className="pointer-events-auto relative flex-1 min-w-0 max-w-md">
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400 dark:text-zinc-500"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, skill, role, company, city..."
          aria-label="Search freelancers by name, skill, role, company, location, or city"
          className="h-10 w-full rounded-lg border border-brand-border bg-brand-surface pl-9 pr-16 text-sm text-brand-primary placeholder:text-gray-400 transition-colors focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-brand-accent-bright dark:focus:bg-brand-dark-bg"
        />
        <div className="absolute right-1.5 flex items-center gap-1">
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-200/70 hover:text-brand-primary dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            aria-expanded={filtersOpen}
            aria-label="Filter freelancers"
            className={`relative flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              filtersOpen || hasActiveFilters
                ? 'bg-brand-accent/10 text-brand-accent dark:bg-brand-accent-bright/15 dark:text-brand-accent-bright'
                : 'text-gray-500 hover:bg-gray-200/70 hover:text-brand-primary dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            {hasActiveFilters && (
              <span
                aria-hidden="true"
                className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-brand-accent dark:bg-brand-accent-bright"
              />
            )}
          </button>
        </div>
      </form>

      {/* Minimal Filters Popover anchored to the Search control */}
      {filtersOpen && (
        <div
          role="dialog"
          aria-label="Filters"
          className="fixed left-3 right-3 top-[76px] z-40 rounded-xl border border-brand-border bg-white p-5 shadow-lg sm:absolute sm:left-0 sm:right-auto sm:top-[calc(100%+8px)] sm:w-[392px] dark:border-brand-border-dark dark:bg-brand-dark-surface"
        >
          <div className="space-y-4">
            {/* Role */}
            <div>
              <label
                htmlFor="filter-role"
                className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-zinc-400"
              >
                Role
              </label>
              <select
                id="filter-role"
                value={filters.role ?? ''}
                onChange={(e) => setRoleFilter(e.target.value || null)}
                className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
              >
                <option value="">All roles</option>
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            {/* Skills */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-zinc-400">
                Skills
              </span>
              <div className="flex flex-wrap gap-1.5">
                {topSkills.map((skill) => {
                  const active = filters.skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkillFilter(skill)}
                      aria-pressed={active}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                          : 'border-brand-border bg-brand-surface text-brand-primary hover:border-gray-300 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-zinc-200 dark:hover:border-zinc-600'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Experience */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-zinc-400">
                Experience
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {EXPERIENCE_OPTIONS.map((opt) => {
                  const active = filters.experience === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setExperienceFilter(active ? null : opt.value)
                      }
                      aria-pressed={active}
                      className={`rounded-md border py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                          : 'border-brand-border bg-brand-surface text-brand-primary hover:border-gray-300 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-zinc-200 dark:hover:border-zinc-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Availability */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-zinc-400">
                Availability
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {AVAILABILITY_OPTIONS.map((status) => {
                  const active = filters.availability === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setAvailabilityFilter(active ? null : status)
                      }
                      aria-pressed={active}
                      className={`rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                          : 'border-brand-border bg-brand-surface text-brand-primary hover:border-gray-300 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-zinc-200 dark:hover:border-zinc-600'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Work Mode: Remote / Onsite / Hybrid */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-zinc-400">
                Work Mode
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {WORK_MODE_OPTIONS.map((mode) => {
                  const active = filters.workModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => toggleWorkModeFilter(mode)}
                      aria-pressed={active}
                      className={`rounded-md border py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                          : 'border-brand-border bg-brand-surface text-brand-primary hover:border-gray-300 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-zinc-200 dark:hover:border-zinc-600'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clear Filters */}
            <div className="flex items-center justify-end border-t border-brand-border pt-3 dark:border-brand-border-dark">
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="text-xs font-medium text-gray-500 transition-colors hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-400 dark:hover:text-white"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
