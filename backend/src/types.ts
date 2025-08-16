export type ID = string;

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
};

export type FridgeReading = {
  id: ID;
  fridge_id: ID;
  ts: string;             // ISO
  temperature_c?: number;
  door_open?: boolean;
  energy_kwh?: number;
};

export type User = { id: ID; name: string; role: string };

export type RepoStore = {
  donors: Donor[];
  requests: Request[];
  bloodUnits: BloodUnit[];
  organs: Organ[];
  notifications: any[];
  fridges: Fridge[];
  fridge_readings: FridgeReading[];
  fridge_maintenance: any[];
  users: User[];
};
