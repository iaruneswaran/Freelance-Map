import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import type { City } from '@/types/domain';
import { useAppStore } from '@/store/useAppStore';

interface CitySelectorProps {
  cities: City[];
  onSelectCity: (city: City | null) => void;
}

export function CitySelector({ cities, onSelectCity }: CitySelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedCityId = useAppStore((s) => s.selectedCityId);

  const activeCity = cities.find((c) => c.id === selectedCityId) ?? null;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select city"
        className="flex h-10 items-center gap-2 rounded-lg border border-brand-border bg-white px-2.5 text-sm font-medium text-brand-primary transition-colors hover:bg-brand-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent sm:px-3 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white dark:hover:bg-brand-dark-surface"
      >
        <MapPin
          className="h-4 w-4 shrink-0 text-gray-500 dark:text-zinc-400"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="hidden max-w-[140px] truncate sm:inline">
          {activeCity ? activeCity.name : 'All Cities'}
        </span>
        <span className="inline text-xs sm:hidden">
          {activeCity ? activeCity.countryCode : 'All'}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Cities"
          className="thin-scroll absolute right-0 top-[calc(100%+8px)] z-40 max-h-80 w-60 overflow-y-auto rounded-xl border border-brand-border bg-white p-1.5 shadow-lg dark:border-brand-border-dark dark:bg-brand-dark-surface"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={activeCity === null}
              onClick={() => {
                onSelectCity(null);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-brand-surface dark:hover:bg-brand-dark-bg"
            >
              <span className="font-medium text-brand-primary dark:text-white">
                All Cities
              </span>
              {activeCity === null && (
                <Check
                  className="h-4 w-4 text-brand-accent dark:text-brand-accent-bright"
                  strokeWidth={2}
                />
              )}
            </button>
          </li>

          <li className="my-1 border-t border-brand-border dark:border-brand-border-dark" />

          {cities.map((city) => {
            const isActive = activeCity?.id === city.id;
            return (
              <li key={city.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    onSelectCity(city);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-brand-surface dark:hover:bg-brand-dark-bg"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-brand-primary dark:text-white">
                      {city.name}
                    </div>
                    <div className="truncate text-xs text-gray-500 dark:text-zinc-400">
                      {city.country}
                    </div>
                  </div>
                  {isActive && (
                    <Check
                      className="h-4 w-4 shrink-0 text-brand-accent dark:text-brand-accent-bright"
                      strokeWidth={2}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
