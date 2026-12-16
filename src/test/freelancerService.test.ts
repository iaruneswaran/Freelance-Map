import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_FREELANCERS } from '@/data/freelancers';
import { filterFreelancers, freelancerService } from '@/services/freelancerService';
import type { FreelancerFilters } from '@/types/domain';

const EMPTY_FILTERS: FreelancerFilters = {
  role: null,
  skills: [],
  experience: null,
  availability: null,
  workModes: [],
};

describe('filterFreelancers', () => {
  it('searches across name, skill, role, company, location, and city', () => {
    expect(filterFreelancers(SEED_FREELANCERS, 'Maya Chen', EMPTY_FILTERS).length).toBe(1);
    expect(
      filterFreelancers(SEED_FREELANCERS, 'MapLibre', EMPTY_FILTERS).some(
        (f) => f.id === 'fl-devon-brooks'
      )
    ).toBe(true);
    expect(
      filterFreelancers(SEED_FREELANCERS, 'UX Researcher', EMPTY_FILTERS).every(
        (f) => f.role === 'UX Researcher' || f.title.includes('UX Researcher')
      )
    ).toBe(true);
    expect(
      filterFreelancers(SEED_FREELANCERS, 'Northstar Labs', EMPTY_FILTERS).map((f) => f.id)
    ).toEqual(['fl-devon-brooks']);
    expect(
      filterFreelancers(SEED_FREELANCERS, 'Shoreditch', EMPTY_FILTERS).map((f) => f.id)
    ).toEqual(['fl-oliver-bennett']);
    expect(
      filterFreelancers(SEED_FREELANCERS, 'Bengaluru', EMPTY_FILTERS).length
    ).toBe(12);
  });

  it('filters by role, skills, experience, availability, and work mode', () => {
    const filtered = filterFreelancers(SEED_FREELANCERS, '', {
      role: 'Frontend Engineer',
      skills: ['TypeScript', 'React'],
      experience: '6-9',
      availability: 'Available now',
      workModes: ['Hybrid'],
    });

    expect(filtered.length).toBeGreaterThan(0);
    for (const f of filtered) {
      expect(f.role).toBe('Frontend Engineer');
      expect(f.skills).toContain('TypeScript');
      expect(f.skills).toContain('React');
      expect(f.experienceYears).toBeGreaterThanOrEqual(6);
      expect(f.experienceYears).toBeLessThanOrEqual(9);
      expect(f.availability).toBe('Available now');
      expect(f.workModes).toContain('Hybrid');
    }
  });

  it('returns empty array when no freelancers match', () => {
    expect(filterFreelancers(SEED_FREELANCERS, 'zzznomatch999', EMPTY_FILTERS)).toEqual([]);
  });
});

describe('freelancerService persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists newly created freelancer profiles and restores them on list', async () => {
    const created = await freelancerService.upsertProfile({
      name: 'Samira Al-Mansoor',
      title: 'Principal Systems Designer',
      role: 'Product Designer',
      locationLabel: 'Hayes Valley, San Francisco',
      cityId: 'sf',
      city: 'San Francisco',
      country: 'United States',
      countryCode: 'US',
      coordinates: { lng: -122.425, lat: 37.777 },
      availability: 'Available now',
      experienceYears: 8,
      workModes: ['Remote', 'Hybrid'],
      skills: ['Design Systems', 'Figma'],
      about: 'Independent systems designer.',
      portfolioUrl: 'https://samira.design',
      linkedinUrl: 'https://linkedin.com/in/samira',
      email: 'samira@samira.design',
      languages: ['English', 'Arabic'],
      hourlyRate: { amount: 150, currency: 'USD' },
      projectsCompleted: 21,
      industries: ['Fintech'],
      openToWork: true,
    });

    const list = await freelancerService.listFreelancers();
    expect(list.some((f) => f.id === created.id && f.name === 'Samira Al-Mansoor')).toBe(
      true
    );
  });
});
