import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/header/Header';
import { ProfileDrawer } from '@/components/drawer/ProfileDrawer';
import { AuthDrawer } from '@/components/drawer/AuthDrawer';
import { ProfileEditorDrawer } from '@/components/drawer/ProfileEditorDrawer';
import { CITIES } from '@/data/cities';
import { SEED_FREELANCERS } from '@/data/freelancers';
import { useAppStore } from '@/store/useAppStore';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Freelancer Community Map UI components', () => {
  it('renders Header with Logo, Search + Filters, City Selector, Theme Toggle, and Login', () => {
    renderWithQuery(
      <Header
        cities={CITIES}
        allFreelancers={SEED_FREELANCERS}
        filteredFreelancers={SEED_FREELANCERS}
        onLogoClick={vi.fn()}
        onSelectCity={vi.fn()}
        onJumpToMatch={vi.fn()}
        onOpenAuth={vi.fn()}
        onOpenEditor={vi.fn()}
        onOpenOwnProfile={vi.fn()}
        onSignOut={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Pinwork Home')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Search name, skill, role, company, city...')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Select city')).toBeInTheDocument();
    expect(screen.getByLabelText(/Switch to (dark|light) mode/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();

    // Open minimal Filters popover
    fireEvent.click(screen.getByLabelText('Filter freelancers'));
    expect(screen.getByLabelText('Role')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
    expect(screen.getByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('Availability')).toBeInTheDocument();
    expect(screen.getByText('Remote')).toBeInTheDocument();
    expect(screen.getByText('Onsite')).toBeInTheDocument();
    expect(screen.getByText('Hybrid')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear Filters' })).toBeInTheDocument();
  });

  it('renders ProfileDrawer with all required freelancer fields and Contact composer', async () => {
    const maya = SEED_FREELANCERS[0];
    renderWithQuery(
      <ProfileDrawer
        freelancer={maya}
        isLoading={false}
        isOwner={false}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );

    expect(screen.getByText(maya.name)).toBeInTheDocument();
    expect(screen.getByText(maya.title)).toBeInTheDocument();
    expect(screen.getAllByText(maya.locationLabel).length).toBeGreaterThan(0);
    expect(screen.getByText(maya.availability)).toBeInTheDocument();
    expect(screen.getByText('9 years')).toBeInTheDocument();
    expect(screen.getByText('$165 / hr')).toBeInTheDocument();
    expect(screen.getByText('38')).toBeInTheDocument();
    expect(screen.getByText('English, Mandarin')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText(maya.about)).toBeInTheDocument();
    expect(screen.getByText('Portfolio Website')).toBeInTheDocument();
    expect(screen.getByText('LinkedIn')).toBeInTheDocument();
    expect(screen.getByText('Dribbble')).toBeInTheDocument();
    expect(screen.getByText(maya.email)).toBeInTheDocument();
    expect(screen.getByText(maya.phone!)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
  });

  it('defaults initial viewport and city selection to Bengaluru', () => {
    const state = useAppStore.getState();
    expect(state.selectedCityId).toBe('bengaluru');
    expect(state.viewport.lng).toBeCloseTo(77.605, 2);
    expect(state.viewport.lat).toBeCloseTo(12.965, 2);
  });

  it('toggles theme via ThemeToggle state cleanly', () => {
    useAppStore.getState().setTheme('light');
    expect(useAppStore.getState().theme).toBe('light');
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    useAppStore.getState().setTheme('light');
  });

  it('validates and signs in via AuthDrawer', async () => {
    const onAuth = vi.fn();
    renderWithQuery(<AuthDrawer onClose={vi.fn()} onAuthenticated={onAuth} />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(onAuth).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'alex@example.com' })
      );
    });
  });

  it('creates and pins a freelancer profile via ProfileEditorDrawer', async () => {
    const onSaved = vi.fn();
    renderWithQuery(
      <ProfileEditorDrawer onClose={vi.fn()} onSaved={onSaved} />
    );

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Alex Rivera' },
    });
    fireEvent.change(screen.getByLabelText('Professional Title'), {
      target: { value: 'Staff Frontend Engineer' },
    });
    fireEvent.change(screen.getByLabelText('Skills (comma-separated)'), {
      target: { value: 'React, TypeScript, MapLibre' },
    });
    fireEvent.change(screen.getByLabelText('Industries (comma-separated)'), {
      target: { value: 'Logistics, SaaS' },
    });
    fireEvent.change(screen.getByLabelText('About'), {
      target: { value: 'Building mapping interfaces.' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alex.rivera@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Portfolio Website'), {
      target: { value: 'https://alexrivera.dev' },
    });
    fireEvent.change(screen.getByLabelText('LinkedIn'), {
      target: { value: 'https://linkedin.com/in/alexrivera' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Pin profile to map' }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Alex Rivera',
          title: 'Staff Frontend Engineer',
          skills: ['React', 'TypeScript', 'MapLibre'],
        })
      );
    });
  });
});
