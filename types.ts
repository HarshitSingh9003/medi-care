export type UserRole = 'nurse' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type PatientStatus = 'Active' | 'Discharged' | 'Deceased';

export interface Patient {
  id: string;
  name: string;
  age: number;
  bedNumber: number | null; // Null if discharged/deceased
  admissionDate: string; // ISO Date string
  initialCondition: string;
  status: PatientStatus;
  dischargeApproved: boolean; // Set by Doctor
  dischargeReady: boolean; // Set when approved, waiting for admin
}

export interface TemperatureRecord {
  id: string;
  patientId: string;
  tempValue: number;
  timestamp: string; // ISO string
  recordedBy: string; // Nurse Name
}

export interface DoctorVisit {
  id: string;
  patientId: string;
  visitedOn: string; // ISO string
  doctorNotes: string;
  doctorId: string;
}

export interface BedStats {
  total: number;
  occupied: number;
  free: number;
}
