import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { useSendMessageMutation } from '@/hooks/useFreelancers';
import { useAppStore } from '@/store/useAppStore';
import type { Freelancer } from '@/types/domain';

interface ProfileDrawerProps {
  freelancer: Freelancer | null;
  isLoading: boolean;
  isOwner: boolean;
  onClose: () => void;
  onEdit: (freelancerId: string) => void;
}

interface ContactFormValues {
  fromName: string;
  fromEmail: string;
  subject: string;
  body: string;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  SGD: 'S$',
};

function formatHourlyRate(amount: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  return `${symbol}${amount} / hr`;
}

function normalizeUrl(url: string): string {
  if (!url) return '#';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export function ProfileDrawer({
  freelancer,
  isLoading,
  isOwner,
  onClose,
  onEdit,
}: ProfileDrawerProps) {
  const [contactOpen, setContactOpen] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const session = useAppStore((s) => s.session);
  const sendMutation = useSendMessageMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    values: {
      fromName: session?.name ?? '',
      fromEmail: session?.email ?? '',
      subject: '',
      body: '',
    },
  });

  if (isLoading && !freelancer) {
    return (
      <div className="flex h-full flex-col p-6">
        <div className="mb-6 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-brand-surface dark:text-zinc-400 dark:hover:bg-brand-dark-surface"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-brand-surface dark:bg-brand-dark-surface" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-40 animate-pulse rounded bg-brand-surface dark:bg-brand-dark-surface" />
              <div className="h-4 w-32 animate-pulse rounded bg-brand-surface dark:bg-brand-dark-surface" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-14 animate-pulse rounded-lg bg-brand-surface dark:bg-brand-dark-surface" />
            <div className="h-14 animate-pulse rounded-lg bg-brand-surface dark:bg-brand-dark-surface" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-brand-surface dark:bg-brand-dark-surface" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-brand-surface dark:bg-brand-dark-surface" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-brand-surface dark:bg-brand-dark-surface" />
          </div>
        </div>
      </div>
    );
  }

  if (!freelancer) return null;

  const onSubmitContact = async (values: ContactFormValues) => {
    await sendMutation.mutateAsync({
      fromName: values.fromName,
      fromEmail: values.fromEmail,
      toFreelancerId: freelancer.id,
      subject: values.subject,
      body: values.body,
    });
    setMessageSent(true);
    reset({
      fromName: values.fromName,
      fromEmail: values.fromEmail,
      subject: '',
      body: '',
    });
  };

  const links = [
    { label: 'Portfolio Website', url: freelancer.portfolioUrl },
    { label: 'LinkedIn', url: freelancer.linkedinUrl },
    ...(freelancer.githubUrl ? [{ label: 'GitHub', url: freelancer.githubUrl }] : []),
    ...(freelancer.behanceUrl ? [{ label: 'Behance', url: freelancer.behanceUrl }] : []),
    ...(freelancer.dribbbleUrl
      ? [{ label: 'Dribbble', url: freelancer.dribbbleUrl }]
      : []),
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Top Bar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-brand-border px-6 dark:border-brand-border-dark">
        <span className="text-xs font-medium text-gray-500 dark:text-zinc-400">
          {freelancer.locationLabel}
        </span>
        <div className="flex items-center gap-2">
          {isOwner && (
            <button
              type="button"
              onClick={() => onEdit(freelancer.id)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-brand-accent transition-colors hover:bg-brand-surface dark:text-brand-accent-bright dark:hover:bg-brand-dark-surface"
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile drawer"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-brand-surface hover:text-brand-primary dark:text-zinc-400 dark:hover:bg-brand-dark-surface dark:hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Scrollable Profile Content */}
      <div className="thin-scroll flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-6">
          {/* Identity: Profile Photo, Name, Professional Title, Location */}
          <div className="flex items-start gap-4">
            <Avatar
              name={freelancer.name}
              src={freelancer.avatarUrl}
              sizeClassName="h-16 w-16"
              textClassName="text-lg font-semibold"
            />
            <div className="min-w-0 flex-1 pt-0.5">
              <h1 className="text-xl font-semibold tracking-tight text-brand-primary dark:text-white">
                {freelancer.name}
              </h1>
              <p className="mt-0.5 text-sm font-medium text-gray-700 dark:text-zinc-300">
                {freelancer.title}
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">
                {freelancer.locationLabel}
              </p>
            </div>
          </div>

          {/* Core Structured Facts */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-y border-brand-border py-4 dark:border-brand-border-dark">
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Availability
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {freelancer.availability}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Open To Work
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {freelancer.openToWork ? 'Yes' : 'No'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Experience
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {freelancer.experienceYears}{' '}
                {freelancer.experienceYears === 1 ? 'year' : 'years'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Hourly Rate
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {formatHourlyRate(
                  freelancer.hourlyRate.amount,
                  freelancer.hourlyRate.currency
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Projects Completed
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {freelancer.projectsCompleted}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500 dark:text-zinc-400">
                Languages
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-primary dark:text-white">
                {freelancer.languages.join(', ')}
              </dd>
            </div>
          </dl>

          {/* About */}
          <section aria-labelledby="profile-about-heading">
            <h2
              id="profile-about-heading"
              className="text-xs font-medium text-gray-500 dark:text-zinc-400"
            >
              About
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-zinc-300">
              {freelancer.about}
            </p>
          </section>

          {/* Skills */}
          <section aria-labelledby="profile-skills-heading">
            <h2
              id="profile-skills-heading"
              className="text-xs font-medium text-gray-500 dark:text-zinc-400"
            >
              Skills
            </h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {freelancer.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-brand-border bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-primary dark:border-brand-border-dark dark:bg-brand-dark-surface dark:text-zinc-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Industries */}
          <section aria-labelledby="profile-industries-heading">
            <h2
              id="profile-industries-heading"
              className="text-xs font-medium text-gray-500 dark:text-zinc-400"
            >
              Industries
            </h2>
            <p className="mt-1.5 text-sm text-brand-primary dark:text-zinc-200">
              {freelancer.industries.join(' · ')}
            </p>
          </section>

          {/* Direct Contact Details */}
          <section aria-labelledby="profile-contact-details-heading">
            <h2
              id="profile-contact-details-heading"
              className="text-xs font-medium text-gray-500 dark:text-zinc-400"
            >
              Direct Contact
            </h2>
            <div className="mt-2 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500 dark:text-zinc-400">Email</span>
                <a
                  href={`mailto:${freelancer.email}`}
                  className="truncate font-medium text-brand-primary hover:text-brand-accent dark:text-white dark:hover:text-brand-accent-bright"
                >
                  {freelancer.email}
                </a>
              </div>
              {freelancer.phone && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-500 dark:text-zinc-400">Phone</span>
                  <a
                    href={`tel:${freelancer.phone}`}
                    className="font-medium text-brand-primary hover:text-brand-accent dark:text-white dark:hover:text-brand-accent-bright"
                  >
                    {freelancer.phone}
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Portfolio & Social Links */}
          <section aria-labelledby="profile-links-heading">
            <h2
              id="profile-links-heading"
              className="text-xs font-medium text-gray-500 dark:text-zinc-400"
            >
              Links
            </h2>
            <ul className="mt-2 divide-y divide-brand-border rounded-lg border border-brand-border dark:divide-brand-border-dark dark:border-brand-border-dark">
              {links.map((item) => (
                <li key={item.label}>
                  <a
                    href={normalizeUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-medium text-brand-primary transition-colors hover:bg-brand-surface dark:text-white dark:hover:bg-brand-dark-surface"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-gray-400 dark:text-zinc-500"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Inline Contact Composer (opened by Contact Button) */}
          {contactOpen && (
            <section
              aria-label={`Message ${freelancer.name}`}
              className="rounded-xl border border-brand-border bg-brand-surface p-4 dark:border-brand-border-dark dark:bg-brand-dark-surface"
            >
              {messageSent ? (
                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-brand-primary dark:text-white">
                    <Check
                      className="h-4 w-4 text-brand-accent dark:text-brand-accent-bright"
                      strokeWidth={2}
                    />
                    <span>Message sent to {freelancer.name}.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMessageSent(false);
                      setContactOpen(false);
                    }}
                    className="text-xs font-medium text-gray-500 hover:text-brand-primary dark:text-zinc-400 dark:hover:text-white"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmitContact)}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-brand-primary dark:text-white">
                      Message {freelancer.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setContactOpen(false)}
                      className="text-xs text-gray-500 hover:text-brand-primary dark:text-zinc-400 dark:hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Your name"
                      {...register('fromName', { required: 'Name is required' })}
                      className="h-9 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                    />
                    {errors.fromName && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.fromName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="email"
                      placeholder="Your email"
                      {...register('fromEmail', {
                        required: 'Email is required',
                        pattern: {
                          value: /^\S+@\S+\.\S+$/,
                          message: 'Enter a valid email',
                        },
                      })}
                      className="h-9 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                    />
                    {errors.fromEmail && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.fromEmail.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Project subject"
                      {...register('subject', { required: 'Subject is required' })}
                      className="h-9 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                    />
                    {errors.subject && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.subject.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <textarea
                      rows={3}
                      placeholder="Share project scope and timeline..."
                      {...register('body', { required: 'Message is required' })}
                      className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-primary focus:border-brand-accent focus:outline-none dark:border-brand-border-dark dark:bg-brand-dark-bg dark:text-white"
                    />
                    {errors.body && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.body.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={sendMutation.isPending}
                    className="h-9 w-full rounded-lg bg-brand-accent text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-brand-accent-bright dark:hover:bg-blue-500"
                  >
                    {sendMutation.isPending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Bottom Sticky Contact Action */}
      <div className="shrink-0 border-t border-brand-border bg-white px-6 py-4 dark:border-brand-border-dark dark:bg-brand-dark-bg">
        <button
          type="button"
          onClick={() => {
            setMessageSent(false);
            setContactOpen((prev) => !prev);
          }}
          className="h-11 w-full rounded-lg bg-brand-accent text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 dark:bg-brand-accent-bright dark:hover:bg-blue-500 dark:focus-visible:ring-offset-brand-dark-bg"
        >
          Contact
        </button>
      </div>
    </div>
  );
}
