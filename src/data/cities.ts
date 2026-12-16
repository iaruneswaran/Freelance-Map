import type { City, Country } from '@/types/domain';

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'IN', name: 'India' },
  { code: 'JP', name: 'Japan' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'CA', name: 'Canada' },
  { code: 'SG', name: 'Singapore' },
];

export const CITIES: City[] = [
  {
    id: 'bengaluru',
    slug: 'bengaluru',
    name: 'Bengaluru',
    country: 'India',
    countryCode: 'IN',
    center: { lng: 77.605, lat: 12.965 },
    defaultZoom: 12.2,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'sf',
    slug: 'san-francisco',
    name: 'San Francisco',
    country: 'United States',
    countryCode: 'US',
    center: { lng: -122.4194, lat: 37.7749 },
    defaultZoom: 12.2,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 'nyc',
    slug: 'new-york',
    name: 'New York',
    country: 'United States',
    countryCode: 'US',
    center: { lng: -73.9857, lat: 40.7306 },
    defaultZoom: 11.8,
    timezone: 'America/New_York',
  },
  {
    id: 'london',
    slug: 'london',
    name: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    center: { lng: -0.118, lat: 51.515 },
    defaultZoom: 11.8,
    timezone: 'Europe/London',
  },
  {
    id: 'berlin',
    slug: 'berlin',
    name: 'Berlin',
    country: 'Germany',
    countryCode: 'DE',
    center: { lng: 13.405, lat: 52.515 },
    defaultZoom: 12.0,
    timezone: 'Europe/Berlin',
  },
  {
    id: 'tokyo',
    slug: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    center: { lng: 139.715, lat: 35.668 },
    defaultZoom: 12.0,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 'amsterdam',
    slug: 'amsterdam',
    name: 'Amsterdam',
    country: 'Netherlands',
    countryCode: 'NL',
    center: { lng: 4.895, lat: 52.37 },
    defaultZoom: 12.4,
    timezone: 'Europe/Amsterdam',
  },
  {
    id: 'toronto',
    slug: 'toronto',
    name: 'Toronto',
    country: 'Canada',
    countryCode: 'CA',
    center: { lng: -79.395, lat: 43.652 },
    defaultZoom: 12.2,
    timezone: 'America/Toronto',
  },
  {
    id: 'singapore',
    slug: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    center: { lng: 103.845, lat: 1.298 },
    defaultZoom: 12.3,
    timezone: 'Asia/Singapore',
  },
  {
    id: 'austin',
    slug: 'austin',
    name: 'Austin',
    country: 'United States',
    countryCode: 'US',
    center: { lng: -97.7431, lat: 30.2672 },
    defaultZoom: 12.3,
    timezone: 'America/Chicago',
  },
];

export function getCityById(cityId: string | null): City | undefined {
  if (!cityId) return undefined;
  return CITIES.find((c) => c.id === cityId);
}

export function getCityBySlug(slug: string | undefined): City | undefined {
  if (!slug) return undefined;
  return CITIES.find((c) => c.slug === slug);
}
