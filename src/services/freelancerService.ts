import { CITIES } from '@/data/cities';
import { SEED_FREELANCERS } from '@/data/freelancers';
import type {
  City,
  DirectMessage,
  ExperienceBand,
  Freelancer,
  FreelancerFilters,
  UserSession,
} from '@/types/domain';

const CUSTOM_PROFILES_KEY = 'pinwork-custom-freelancers-v1';
const MESSAGES_KEY = 'pinwork-messages-v1';

function readStoredProfiles(): Freelancer[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredProfiles(profiles: Freelancer[]) {
  try {
    localStorage.setItem(CUSTOM_PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function mergeFreelancers(): Freelancer[] {
  const custom = readStoredProfiles();
  const byId = new Map<string, Freelancer>();

  for (const item of SEED_FREELANCERS) {
    byId.set(item.id, item);
  }
  for (const item of custom) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

function matchesExperienceBand(years: number, band: ExperienceBand): boolean {
  switch (band) {
    case '0-2':
      return years <= 2;
    case '3-5':
      return years >= 3 && years <= 5;
    case '6-9':
      return years >= 6 && years <= 9;
    case '10+':
      return years >= 10;
  }
}

export function filterFreelancers(
  list: Freelancer[],
  searchQuery: string,
  filters: FreelancerFilters
): Freelancer[] {
  const q = searchQuery.trim().toLowerCase();

  return list.filter((f) => {
    if (q) {
      const searchable = [
        f.name,
        f.title,
        f.role,
        f.company ?? '',
        f.locationLabel,
        f.city,
        f.country,
        ...f.skills,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(q)) {
        return false;
      }
    }

    if (filters.role && f.role !== filters.role) {
      return false;
    }

    if (filters.skills.length > 0) {
      const lowerSkills = f.skills.map((s) => s.toLowerCase());
      const hasAll = filters.skills.every((reqSkill) =>
        lowerSkills.includes(reqSkill.toLowerCase())
      );
      if (!hasAll) return false;
    }

    if (filters.experience && !matchesExperienceBand(f.experienceYears, filters.experience)) {
      return false;
    }

    if (filters.availability && f.availability !== filters.availability) {
      return false;
    }

    if (filters.workModes.length > 0) {
      const hasMode = filters.workModes.some((mode) => f.workModes.includes(mode));
      if (!hasMode) return false;
    }

    return true;
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const freelancerService = {
  async listFreelancers(): Promise<Freelancer[]> {
    return mergeFreelancers();
  },

  async listCities(): Promise<City[]> {
    return CITIES;
  },

  async upsertProfile(
    input: Omit<Freelancer, 'id' | 'slug' | 'updatedAt'> & { id?: string }
  ): Promise<Freelancer> {
    await delay(180);
    const id = input.id ?? `fl-${Date.now()}`;
    const slug = `${slugifyName(input.name)}-${id.slice(-4)}`;

    const profile: Freelancer = {
      ...input,
      id,
      slug,
      updatedAt: new Date().toISOString(),
    };

    const existing = readStoredProfiles().filter((p) => p.id !== profile.id);
    writeStoredProfiles([profile, ...existing]);
    return profile;
  },

  async signIn(email: string, name?: string): Promise<UserSession> {
    await delay(160);
    const all = mergeFreelancers();
    const matched = all.find(
      (f) => f.email.toLowerCase() === email.trim().toLowerCase()
    );
    const cleanEmail = email.trim();
    const fallbackName =
      name?.trim() ||
      matched?.name ||
      cleanEmail.split('@')[0].replace(/[._-]+/g, ' ');

    return {
      id: matched?.ownerUserId ?? `usr-${slugifyName(cleanEmail)}`,
      email: cleanEmail,
      name: fallbackName
        .split(' ')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
      freelancerId: matched?.id,
    };
  },

  async sendMessage(
    payload: Omit<DirectMessage, 'id' | 'createdAt'>
  ): Promise<DirectMessage> {
    await delay(160);
    const message: DirectMessage = {
      ...payload,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem(MESSAGES_KEY);
      const list: DirectMessage[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(MESSAGES_KEY, JSON.stringify([message, ...list]));
    } catch {
      // Ignore storage error
    }
    return message;
  },
};
