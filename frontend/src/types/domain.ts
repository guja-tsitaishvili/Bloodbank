// ---- Basic primitives -------------------------------------------------------
export type ID = string | number;
export type ISODateString = string;
export type Maybe<T> = T | null | undefined;

// ---- Roles & Auth -----------------------------------------------------------
export const ALL_ROLES = ['admin', 'doctor', 'user'] as const;
export type Role = (typeof ALL_ROLES)[number];

export interface User {
  id: string | number;
  name: string;
  email?: string;
  roles: Role[];
}


// ---- Common error/response shapes ------------------------------------------
export interface ApiError {
  message: string;
  status?: number;      // HTTP status code if available
  code?: string;        // backend/app specific error code
  retryAfterMs?: number;
  cause?: unknown;
}

export interface ApiListResponse<T> {
  items: T[];
  total?: number;
  next?: string | null;
  prev?: string | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ---- Blood & Organ domain ---------------------------------------------------
export const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+'] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

export interface Donor {
  id: ID;
  name: string;
  age?: number;
  city?: string;
  bloodType: BloodType;
  lastDonationAt?: ISODateString;
}

export type BloodUnitStatus = 'available' | 'reserved' | 'used' | 'expired';

export interface BloodUnit {
  id: ID;
  bloodType: BloodType;
  collectedAt: ISODateString;
  expiresAt: ISODateString;
  donorId?: ID;
  fridgeId?: ID;
  status: BloodUnitStatus;
}

export const ORGAN_TYPES = [
  'heart','lung','liver','kidney','pancreas','intestine','cornea'
] as const;
export type OrganType = (typeof ORGAN_TYPES)[number];

export type OrganStatus = 'available' | 'allocated' | 'transit' | 'expired';

export interface Organ {
  id: ID;
  type: OrganType;
  donorBloodType: BloodType;
  city?: string;
  viableUntil: ISODateString;
  fridgeId?: ID;
  donorId?: ID;
  status: OrganStatus;
}

// ---- Requests & Matching ----------------------------------------------------
export type RequestKind = 'blood' | 'organ';

export interface BaseRequest {
  id: ID;
  kind: RequestKind;
  city?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  createdAt: ISODateString;
  status?: 'open' | 'matched' | 'fulfilled' | 'cancelled';
}

export interface BloodRequest extends BaseRequest {
  kind: 'blood';
  bloodType: BloodType;
  unitsNeeded: number;
}

export interface OrganRequest extends BaseRequest {
  kind: 'organ';
  organType: OrganType;
  viableUntil: ISODateString;
}

export type Request = BloodRequest | OrganRequest;

export interface Match {
  id: ID;
  requestId: ID;
  candidateId: ID;     // BloodUnit/Organ id
  score: number;       // 0..1
  distanceKm?: number;
  city?: string;
  viableUntil?: ISODateString; // handy for UI (organs)
}

// ---- Fridges & Alerts -------------------------------------------------------
export interface Fridge {
  id: ID;
  name: string;
  location?: string;
  tempC?: number;
  doorOpenRatio?: number;      // 0..1 over some period
  lastMaintenanceAt?: ISODateString;
}

export type AlertLevel = 'info' | 'warning' | 'error';

export interface Alert {
  id: ID;
  level: AlertLevel;
  message: string;
  createdAt: ISODateString;
  fridgeId?: ID;
}

// ---- Simulation flags (from simSlice / simQS) -------------------------------
export interface SimFlags {
  delayMs?: number;
  failCode?: number | null;
  empty?: boolean;
  rateAfter?: number | null;
  flaky?: number | boolean; // you use 0..1, allow boolean too
  timeout?: boolean;
  offline?: boolean;
}