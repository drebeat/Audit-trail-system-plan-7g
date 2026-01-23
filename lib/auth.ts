// Simulated patient authentication system
// In production, this would use a real auth service like Auth.js or Supabase

const STORAGE_KEY = 'healthcare_auth';

export interface Patient {
  id: string;
  email: string;
  name: string;
  mrn: string; // Medical Record Number
  dateOfBirth: string;
  createdAt: string;
}

export interface AuthSession {
  patient: Patient;
  token: string;
  expiresAt: number;
}

// Simulated patient database
const patientsDB: Record<string, Patient & { password: string }> = {
  'patient1@example.com': {
    id: 'pat_001',
    email: 'patient1@example.com',
    name: 'Sarah Johnson',
    mrn: 'MRN-2024-001',
    dateOfBirth: '1985-06-15',
    password: 'Demo@123456', // In production, use bcrypt
    createdAt: new Date('2024-01-15').toISOString(),
  },
  'patient2@example.com': {
    id: 'pat_002',
    email: 'patient2@example.com',
    name: 'Michael Chen',
    mrn: 'MRN-2024-002',
    dateOfBirth: '1990-03-22',
    password: 'Demo@123456',
    createdAt: new Date('2024-02-10').toISOString(),
  },
};

export function signup(
  email: string,
  password: string,
  name: string,
  dateOfBirth: string
): { success: boolean; message: string; patient?: Patient } {
  if (patientsDB[email]) {
    return { success: false, message: 'Email already registered' };
  }

  if (password.length < 8) {
    return { success: false, message: 'Password must be at least 8 characters' };
  }

  const patient: Patient & { password: string } = {
    id: `pat_${Date.now()}`,
    email,
    name,
    mrn: `MRN-${Date.now()}`,
    dateOfBirth,
    password, // In production, hash this!
    createdAt: new Date().toISOString(),
  };

  patientsDB[email] = patient;

  const { password: _, ...patientData } = patient;
  return {
    success: true,
    message: 'Account created successfully',
    patient: patientData,
  };
}

export function login(
  email: string,
  password: string
): { success: boolean; message: string; token?: string } {
  const patient = patientsDB[email];

  if (!patient) {
    return { success: false, message: 'Patient not found' };
  }

  if (patient.password !== password) {
    return { success: false, message: 'Invalid password' };
  }

  const token = btoa(`${email}:${Date.now()}`);
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  const session: AuthSession = {
    patient: {
      id: patient.id,
      email: patient.email,
      name: patient.name,
      mrn: patient.mrn,
      dateOfBirth: patient.dateOfBirth,
      createdAt: patient.createdAt,
    },
    token,
    expiresAt,
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  return { success: true, message: 'Login successful', token };
}

export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  const session: AuthSession = JSON.parse(stored);

  if (Date.now() > session.expiresAt) {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }

  return session;
}

export function logout(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

// Demo credentials for quick testing
export const DEMO_CREDENTIALS = {
  email: 'patient1@example.com',
  password: 'Demo@123456',
  name: 'Sarah Johnson',
};
