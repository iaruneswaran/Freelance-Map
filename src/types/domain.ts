export type ThemeMode = 'light' | 'dark';

export type AvailabilityStatus =
  | 'Available now'
  | 'Within 2 weeks'
  | 'Part-time'
  | 'Booked';

export type WorkMode = 'Remote' | 'Onsite' | 'Hybrid';

export type ExperienceBand = '0-2' | '3-5' | '6-9' | '10+';

export interface Coordinates {
  lng: number;
  lat: number;
}

export interface HourlyRate {
  amount: number;
  currency: string;
}

export interface Freelancer {
  id: string;
  slug: string;
  name: string;
  title: string;
  role: string;
  company?: string;
  avatarUrl?: string;
  locationLabel: string;
  cityId: string;
  city: string;
  country: string;
  countryCode: string;
  coordinates: Coordinates;
  availability: AvailabilityStatus;
  experienceYears: number;
  workModes: WorkMode[];
  skills: string[];
  about: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl?: string;
  behanceUrl?: string;
  dribbbleUrl?: string;
  email: string;
  phone?: string;
  languages: string[];
  hourlyRate: HourlyRate;
  projectsCompleted: number;
  industries: string[];
  openToWork: boolean;
  // Future-ready domain fields
  verified?: boolean;
  communityIds?: string[];
  ownerUserId?: string;
  updatedAt: string;
}

export interface FreelancerFilters {
  role: string | null;
  skills: string[];
  experience: ExperienceBand | null;
  availability: AvailabilityStatus | null;
  workModes: WorkMode[];
}

export interface Country {
  code: string;
  name: string;
}

export interface City {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  center: Coordinates;
  defaultZoom: number;
  minZoom?: number;
  maxZoom?: number;
  bounds?: [[number, number], [number, number]];
  timezone: string;
}

export interface MapViewportState {
  lng: number;
  lat: number;
  zoom: number;
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
  freelancerId?: string;
}

export type DrawerView =
  | { type: 'closed' }
  | { type: 'profile'; freelancerId: string }
  | { type: 'auth' }
  | { type: 'editor'; freelancerId?: string };

// Future-ready interfaces for expansion without changing core UI structure
export interface Community {
  id: string;
  slug: string;
  name: string;
  cityId: string;
  countryCode: string;
  description: string;
  memberCount: number;
}

export interface SavedProfile {
  userId: string;
  freelancerId: string;
  savedAt: string;
}

export interface DirectMessage {
  id: string;
  fromEmail: string;
  fromName: string;
  toFreelancerId: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  cityId: string;
  coordinates: Coordinates;
  startsAt: string;
  venue: string;
}

export interface CoworkingSpace {
  id: string;
  name: string;
  cityId: string;
  coordinates: Coordinates;
  address: string;
}

export interface JobOpportunity {
  id: string;
  title: string;
  company: string;
  cityId?: string;
  workModes: WorkMode[];
  skills: string[];
  postedAt: string;
}
