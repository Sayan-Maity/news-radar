export interface User {
  id?: string;
  email: string;
  name?: string;
  role?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export type SecurityLevel = 'high' | 'medium' | 'low';

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: SecurityLevel;
}

export interface Site {
  siteId: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
  zones: Zone[];
}

export interface AnalyticsTimeQuery {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  footfall: number;
}

export interface DwellResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface OccupancyResponse {
  siteId: string;
  timezone: string;
  fromUtc: number;
  toUtc: number;
  buckets: OccupancyBucket[];
}

export interface DemographicsBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DemographicsResponse {
  siteId: string;
  timezone: string;
  fromUtc: number;
  toUtc: number;
  buckets: DemographicsBucket[];
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  gender: 'male' | 'female';
  zoneId: string;
  zoneName: string;
  severity: SecurityLevel;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface EntryExitQuery extends AnalyticsTimeQuery {
  pageSize?: number;
  pageNumber?: number;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}

export type MovementDirection = 'entry' | 'exit' | 'zone-entry' | 'zone-exit';

export interface AlertEvent {
  ts: number;
  eventId: string;
  direction: MovementDirection;
  personName: string;
  severity: SecurityLevel;
  zoneName: string;
  zoneId: string;
  siteId?: string;
}

export interface LiveOccupancyEvent {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
}
