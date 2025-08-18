// types.ts  (replace file with this updated version)
export type ID = string;
  //ლოკაცია lat , lng 
export type Location = { city: string; lat: number; lng: number } | null;

export type Donor = {
  id: ID;
  name: string;
  blood_type: 'O-'|'O+'|'A-'|'A+'|'B-'|'B+'|'AB-'|'AB+';
  location?: Location;
};

export type BloodUnitStatus = 'available' | 'reserved' | 'used';

export type BloodUnit = {
  id: ID;
  blood_type: Donor['blood_type'];
  collected_at: string;   // ISO
  expires_at: string;     // ISO
  status: BloodUnitStatus;
  storage_location?: string;
  fridge_id?: ID;

  /** NEW: logistics / concurrency */
  site_id?: ID;           // derived from fridge's site
  reservation_id?: ID;    // if reserved, link to Reservation.id
  version?: number;       // optimistic concurrency counter
};

export type OrganStatus = 'available' | 'expired' | 'unavailable';
export type Organ = {
  id: ID;
  type: 'kidney'|'heart'|'lung'|'pancreas'|string;
  donor_id: ID;
  donor_blood_type: Donor['blood_type'];
  location: Location;
  retrieved_at: string;   // ISO
  viable_until: string;   // ISO
  status: OrganStatus;
};

export type RequestBlood = {
  id: ID;
  kind: 'blood';
  blood_type: Donor['blood_type'];
  urgency: number; // 1..3
};

export type RequestOrgan = {
  id: ID;
  kind: 'organ';
  organ_type: Organ['type'];
  recipient_blood_type?: Donor['blood_type'];
  urgency: number;
};

export type Request = RequestBlood | RequestOrgan;

export type MatchBlood = { donor: Donor; score: number };
export type MatchOrgan = { organ: Organ; score: number };

/** NEW: Sites (hospitals/locations) */
export type Site = {
  id: ID;          // e.g. 'S-TBILISI'
  name: string;    // e.g. 'Tbilisi General'
  city: string;    // for display/geo later
};

/** Fridge extended to carry site ownership */
export type Fridge = {
  id: ID;
  name: string;
  capacity_units?: number;
  energy_kwh_per_day?: number;
  electricity_price_per_kwh?: number;
  temperature_c: number;
  temp_min_c: number;
  temp_max_c: number;
  last_maintained_at: string; // ISO

 
  site_id?: ID;
};
 // this is used to display sensor data, temperature door events energy 
export type FridgeReading = {
  id: ID;
  fridge_id: ID;
  ts: string;             // ISO
  temperature_c?: number;
  door_open?: boolean;
  energy_kwh?: number;
};

/*Reservation (soft lock before packaging/shipping) */
export type ReservationState = 'active' | 'cancelled' | 'expired' | 'fulfilled';
export type Reservation = {
  id: ID;
  source_site_id: ID;
  target_site_id: ID;
  unit_ids: ID[];
  created_at: string;   // ISO
  expires_at: string;   // ISO (auto-release)
  state: ReservationState;
  version: number;  //
  client_token?: string; // idempotency key supporst idempotency client token and currency
};
//Reads the record with its current version. da versias cvlis , tu udris versiebi mashin safe, tu ara reject, da mere;



/** Roles for auth */
export type Role = 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'patient' | 'user';

/** Primary auth user shape stored in repo */
export type AuthUser = {
  id: ID;
  name: string;
  email: string;
  roles: Role[];
  verified: boolean;
  password_hash: string;
  created_at: string; // ISO
}; 
//AuthUser is full DB record (with password_hash).
//PublicUser hides sensitive fields when sending to clients (Omit utility type).
/** What we return to clients */
export type PublicUser = Omit<AuthUser, 'password_hash'>;

/** Email verification token */
export type VerificationToken = {
  token: string;
  user_id: ID;
  sent_at: string;     // ISO
  expires_at: string;  // ISO
  used: boolean;
};

/** Repo */
export type RepoStore = { //centraluri memory database schema, 
  donors: Donor[];
  requests: Request[];
  bloodUnits: BloodUnit[];
  organs: Organ[];
  notifications: any[];
  fridges: Fridge[];
  fridge_readings: FridgeReading[];
  fridge_maintenance: any[];
  users: AuthUser[];
  verification_tokens: VerificationToken[];

  /** NEW containers */
  sites: Site[];
  reservations: Reservation[];
}; 
// iso - date format 
