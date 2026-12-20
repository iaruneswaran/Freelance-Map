import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Crosshair, X } from 'lucide-react';
import { getActiveCities, getCityById } from '@/data/cities';
import { useSaveProfileMutation } from '@/hooks/useFreelancers';
import { useAppStore } from '@/store/useAppStore';
import type { AvailabilityStatus, Freelancer, WorkMode } from '@/types/domain';

interface ProfileEditorDrawerProps {
  existingProfile?: Freelancer;
  onClose: () => void;
  onSaved: (freelancer: Freelancer) => void;
}

interface EditorFormValues {
  name: string;
  title: string;
  role: string;
  company: string;
  avatarUrl: string;
  cityId: string;
  locationLabel: string;
  availability: AvailabilityStatus;
  experienceYears: number;
  workModes: WorkMode[];
  skillsInput: string;
  industriesInput: string;
  languagesInput: string;
  hourlyRateAmount: number;
  hourlyRateCurrency: string;
  projectsCompleted: number;
  openToWork: boolean;
  about: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  behanceUrl: string;
  dribbbleUrl: string;
}

const ROLE_OPTIONS = [
  'Product Designer',
  'Frontend Engineer',
  'Full-Stack Engineer',
  'Backend Engineer',
  'Mobile Engineer',
  'Brand Designer',
  'Motion Designer',
  'UX Researcher',
  'Data Engineer',
  'Industrial Designer',
];

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Available now',
  'Within 2 weeks',
  'Part-time',
  'Booked',
];

const WORK_MODE_OPTIONS: WorkMode[] = ['Remote', 'Onsite', 'Hybrid'];

const CURRENCY_OPTIONS = ['USD', 'EUR', 'GBP', 'CAD', 'SGD'];

function parseCsvList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ProfileEditorDrawer({
  existingProfile,
  onClose,
  onSaved,
}: ProfileEditorDrawerProps) {
  const session = useAppStore((s) => s.session);
  const selectedCityId = useAppStore((s) => s.selectedCityId);
  const isPickingLocation = useAppStore((s) => s.isPickingLocation);
  const setPickingLocation = useAppStore((s) => s.setPickingLocation);
  const draftCoordinates = useAppStore((s) => s.draftCoordinates);
  const setDraftCoordinates = useAppStore((s) => s.setDraftCoordinates);
  const requestFlyTo = useAppStore((s) => s.requestFlyTo);

  const saveMutation = useSaveProfileMutation();

  const activeCities = getActiveCities();
  const defaultCity = activeCities[0];
  const initialCityId =
    existingProfile?.cityId ?? selectedCityId ?? defaultCity.id;
  const initialCity = getCityById(initialCityId) ?? defaultCity;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditorFormValues>({
    defaultValues: {
      name: existingProfile?.name ?? session?.name ?? '',
      title: existingProfile?.title ?? '',
      role: existingProfile?.role ?? ROLE_OPTIONS[0],
      company: existingProfile?.company ?? '',
      avatarUrl: existingProfile?.avatarUrl ?? '',
      cityId: initialCity.id,
      locationLabel:
        existingProfile?.locationLabel ?? `${initialCity.name}, ${initialCity.country}`,
      availability: existingProfile?.availability ?? 'Available now',
      experienceYears: existingProfile?.experienceYears ?? 5,
      workModes: existingProfile?.workModes ?? ['Remote', 'Hybrid'],
      skillsInput: existingProfile?.skills.join(', ') ?? '',
      industriesInput: existingProfile?.industries.join(', ') ?? '',
      languagesInput: existingProfile?.languages.join(', ') ?? 'English',
      hourlyRateAmount: existingProfile?.hourlyRate.amount ?? 120,
      hourlyRateCurrency: existingProfile?.hourlyRate.currency ?? 'USD',
      projectsCompleted: existingProfile?.projectsCompleted ?? 12,
      openToWork: existingProfile?.openToWork ?? true,
      about: existingProfile?.about ?? '',
      email: existingProfile?.email ?? session?.email ?? '',
      phone: existingProfile?.phone ?? '',
      portfolioUrl: existingProfile?.portfolioUrl ?? '',
      linkedinUrl: existingProfile?.linkedinUrl ?? '',
      githubUrl: existingProfile?.githubUrl ?? '',
      behanceUrl: existingProfile?.behanceUrl ?? '',
      dribbbleUrl: existingProfile?.dribbbleUrl ?? '',
    },
  });

  const watchedCityId = watch('cityId');
  const watchedWorkModes = watch('workModes');
  const watchedOpenToWork = watch('openToWork');

  // Initialize draft pin coordinates cleanly
  useEffect(() => {
    if (!draftCoordinates) {
      setDraftCoordinates(
        existingProfile?.coordinates ?? initialCity.center
      );
    }
  }, [draftCoordinates, existingProfile, initialCity, setDraftCoordinates]);

  const handleCityChange = (newCityId: string) => {
    setValue('cityId', newCityId);
    const city = getCityById(newCityId);
    if (!city) return;
    setDraftCoordinates(city.center);
    setValue('locationLabel', `${city.name}, ${city.country}`);
    requestFlyTo(city.center.lng, city.center.lat, city.defaultZoom);
  };

  const toggleWorkMode = (mode: WorkMode) => {
    const exists = watchedWorkModes.includes(mode);
    const next = exists
      ? watchedWorkModes.filter((m) => m !== mode)
      : [...watchedWorkModes, mode];
    setValue('workModes', next.length > 0 ? next : [mode]);
  };

  const onSubmit = async (values: EditorFormValues) => {
    const city = getCityById(values.cityId) ?? defaultCity;
    const coords = draftCoordinates ?? city.center;

    const saved = await saveMutation.mutateAsync({
      id: existingProfile?.id,
      name: values.name.trim(),
      title: values.title.trim(),
      role: values.role,
      company: values.company.trim() || undefined,
      avatarUrl: values.avatarUrl.trim() || undefined,
      locationLabel: values.locationLabel.trim(),
      cityId: city.id,
      city: city.name,
      country: city.country,
      countryCode: city.countryCode,
      coordinates: coords,
      availability: values.availability,
      experienceYears: Number(values.experienceYears) || 0,
      workModes: values.workModes.length > 0 ? values.workModes : ['Remote'],
      skills: parseCsvList(values.skillsInput),
      industries: parseCsvList(values.industriesInput),
      languages: parseCsvList(values.languagesInput),
      hourlyRate: {
        amount: Number(values.hourlyRateAmount) || 0,
        currency: values.hourlyRateCurrency,
      },
      projectsCompleted: Number(values.projectsCompleted) || 0,
      openToWork: values.openToWork,
      about: values.about.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      portfolioUrl: values.portfolioUrl.trim(),
      linkedinUrl: values.linkedinUrl.trim(),
      githubUrl: values.githubUrl.trim() || undefined,
      behanceUrl: values.behanceUrl.trim() || undefined,
      dribbbleUrl: values.dribbbleUrl.trim() || undefined,
      ownerUserId: session?.id,
      verified: existingProfile?.verified,
      communityIds: existingProfile?.communityIds,
    });

    setPickingLocation(false);
    onSaved(saved);
  };

  const activeCoords = draftCoordinates ?? getCityById(watchedCityId)?.center ?? defaultCity.center;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-brand-border px-6 dark:border-brand-border-dark">
        <span className="text-sm font-semibold text-brand-primary dark:text-white">
          {existingProfile ? 'Edit profile' : 'Create freelancer profile'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile editor"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-brand-surface hover:text-brand-primary dark:text-zinc-400 dark:hover:bg-brand-dark-surface dark:hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="thin-scroll flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            {/* Location & Pin Placement */}
            <div className="rounded-xl border border-brand-border bg-brand-surface p-4 dark:border-brand-border-dark dark:bg-brand-dark-surface">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label
                    htmlFor="editor-city"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    City
                  </label>
                  <select
                    id="editor-city"
                    value={watchedCityId}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="h-9 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                  >
                    {activeCities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}, {city.country}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="editor-location"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    Neighborhood / Location Label
                  </label>
                  <input
                    id="editor-location"
                    type="text"
                    placeholder="Hayes Valley, San Francisco"
                    {...register('locationLabel', {
                      required: 'Location is required',
                    })}
                    className="h-9 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                  />
                  {errors.locationLabel && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.locationLabel.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-gray-500 dark:text-zinc-400">
                    Pin: {activeCoords.lat.toFixed(4)}, {activeCoords.lng.toFixed(4)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPickingLocation(!isPickingLocation)}
                    className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      isPickingLocation
                        ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                        : 'border-brand-border bg-white text-brand-primary hover:bg-gray-50 dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>
                      {isPickingLocation ? 'Click map to pin...' : 'Set pin on map'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Identity */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="editor-name"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Full Name
                </label>
                <input
                  id="editor-name"
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="editor-title"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Professional Title
                </label>
                <input
                  id="editor-title"
                  type="text"
                  placeholder="Senior Product Designer"
                  {...register('title', { required: 'Title is required' })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="editor-role"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    Role Category
                  </label>
                  <select
                    id="editor-role"
                    {...register('role')}
                    className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="editor-company"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    Studio / Company (optional)
                  </label>
                  <input
                    id="editor-company"
                    type="text"
                    placeholder="Independent"
                    {...register('company')}
                    className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="editor-avatar"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Profile Photo URL (optional — initials shown if blank)
                </label>
                <input
                  id="editor-avatar"
                  type="url"
                  placeholder="https://..."
                  {...register('avatarUrl')}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>
            </div>

            {/* Availability & Rates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="editor-availability"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Availability
                </label>
                <select
                  id="editor-availability"
                  {...register('availability')}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                >
                  {AVAILABILITY_OPTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="editor-experience"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Experience (years)
                </label>
                <input
                  id="editor-experience"
                  type="number"
                  min={0}
                  max={50}
                  {...register('experienceYears', {
                    required: 'Required',
                    valueAsNumber: true,
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-rate"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Hourly Rate
                </label>
                <div className="flex gap-1.5">
                  <select
                    aria-label="Currency"
                    {...register('hourlyRateCurrency')}
                    className="h-9 rounded-lg border border-brand-border bg-brand-surface px-2 text-xs text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    id="editor-rate"
                    type="number"
                    min={1}
                    {...register('hourlyRateAmount', {
                      required: 'Required',
                      valueAsNumber: true,
                    })}
                    className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="editor-projects"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Projects Completed
                </label>
                <input
                  id="editor-projects"
                  type="number"
                  min={0}
                  {...register('projectsCompleted', {
                    required: 'Required',
                    valueAsNumber: true,
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>
            </div>

            {/* Work Mode & Open to Work */}
            <div className="space-y-3">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300">
                  Work Mode
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {WORK_MODE_OPTIONS.map((mode) => {
                    const active = watchedWorkModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => toggleWorkMode(mode)}
                        aria-pressed={active}
                        className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? 'border-brand-accent bg-brand-accent text-white dark:border-brand-accent-bright dark:bg-brand-accent-bright'
                            : 'border-brand-border bg-brand-surface text-brand-primary dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-zinc-200'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-brand-border bg-brand-surface px-3 py-2.5 dark:border-brand-border-dark dark:bg-brand-dark-surface">
                <span className="text-sm font-medium text-brand-primary dark:text-white">
                  Open To Work
                </span>
                <input
                  type="checkbox"
                  checked={watchedOpenToWork}
                  onChange={(e) => setValue('openToWork', e.target.checked)}
                  className="h-4 w-4 accent-brand-accent"
                />
              </label>
            </div>

            {/* Skills, Industries, Languages */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="editor-skills"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Skills (comma-separated)
                </label>
                <input
                  id="editor-skills"
                  type="text"
                  placeholder="React, TypeScript, Figma"
                  {...register('skillsInput', {
                    required: 'Add at least one skill',
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.skillsInput && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.skillsInput.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="editor-industries"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Industries (comma-separated)
                </label>
                <input
                  id="editor-industries"
                  type="text"
                  placeholder="Fintech, Developer Tools"
                  {...register('industriesInput', {
                    required: 'Add at least one industry',
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-languages"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Languages (comma-separated)
                </label>
                <input
                  id="editor-languages"
                  type="text"
                  placeholder="English, Spanish"
                  {...register('languagesInput', {
                    required: 'Add at least one language',
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-about"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  About
                </label>
                <textarea
                  id="editor-about"
                  rows={3}
                  placeholder="Concise summary of your craft and focus areas..."
                  {...register('about', { required: 'About bio is required' })}
                  className="w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.about && (
                  <p className="mt-1 text-xs text-red-600">{errors.about.message}</p>
                )}
              </div>
            </div>

            {/* Contact & Social Links */}
            <div className="space-y-3 border-t border-brand-border pt-4 dark:border-brand-border-dark">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="editor-email"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    Email
                  </label>
                  <input
                    id="editor-email"
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="editor-phone"
                    className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="editor-phone"
                    type="tel"
                    {...register('phone')}
                    className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="editor-portfolio"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  Portfolio Website
                </label>
                <input
                  id="editor-portfolio"
                  type="url"
                  placeholder="https://yoursite.com"
                  {...register('portfolioUrl', {
                    required: 'Portfolio website is required',
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.portfolioUrl && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.portfolioUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="editor-linkedin"
                  className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-zinc-300"
                >
                  LinkedIn
                </label>
                <input
                  id="editor-linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  {...register('linkedinUrl', {
                    required: 'LinkedIn URL is required',
                  })}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                {errors.linkedinUrl && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.linkedinUrl.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <input
                  type="url"
                  placeholder="GitHub URL (optional)"
                  aria-label="GitHub URL"
                  {...register('githubUrl')}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                <input
                  type="url"
                  placeholder="Behance URL (optional)"
                  aria-label="Behance URL"
                  {...register('behanceUrl')}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
                <input
                  type="url"
                  placeholder="Dribbble URL (optional)"
                  aria-label="Dribbble URL"
                  {...register('dribbbleUrl')}
                  className="h-9 w-full rounded-lg border border-brand-border bg-brand-surface px-3 text-sm text-brand-primary focus:border-brand-accent focus:bg-white focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-brand-border bg-white px-6 py-4 dark:border-brand-border-dark dark:bg-brand-dark-bg">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="h-11 w-full rounded-lg bg-brand-accent text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-brand-accent-bright dark:hover:bg-blue-500"
          >
            {saveMutation.isPending
              ? 'Saving profile...'
              : existingProfile
                ? 'Save changes'
                : 'Pin profile to map'}
          </button>
        </div>
      </form>
    </div>
  );
}
