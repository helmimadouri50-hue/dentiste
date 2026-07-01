export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'dentist' | 'staff';
  created_at: string;
}

export interface Patient {
  id: string;
  full_name: string;
  email?: string;
  phone: string;
  date_of_birth: string;
  gender: 'M' | 'F' | 'Other';
  address?: string;
  medical_history?: string[];
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id?: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  patient_dob: string;
  preferred_date: string;
  preferred_time_slot: 'morning' | 'afternoon';
  scheduled_date?: string; // Format: ISO Date string or ISO Date-Time
  status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
  is_urgent: boolean;
  reason: string;
  created_at: string;
}

export interface Note {
  id: string;
  patient_id: string;
  dentist_id: string;
  content: string;
  treatment_type: string; // e.g. "Consultation", "Carie", "Détartrage", "Extraction", etc.
  created_at: string;
  dentist_name?: string; // Helper for display
}
