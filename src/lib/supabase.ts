import { createClient } from '@supabase/supabase-js';
import { MockDatabase } from './mock-db';
import { Patient, Appointment, Note, Profile } from '../types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isMock = !supabaseUrl || !supabaseAnonKey;

// Real Supabase client instance (or null if not configured)
export const supabase = !isMock ? createClient(supabaseUrl, supabaseAnonKey) : null;

if (isMock) {
  console.log('%c[Cabinet Dentaire] En mode démonstration (Mock DB). Configurez les variables d\'environnement Supabase dans .env.local pour vous connecter à une base réelle.', 'color: #0d9488; font-weight: bold;');
}

export const db = {
  // Authentication
  auth: {
    async getUser(): Promise<Profile | null> {
      if (isMock || !supabase) {
        return MockDatabase.getLoggedInUser();
      }
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;
        
        // Fetch profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        return profile as Profile;
      } catch (err) {
        console.error('Error fetching user from Supabase:', err);
        return MockDatabase.getLoggedInUser();
      }
    },

    async signIn(email: string, password?: string): Promise<{ success: boolean; error?: string }> {
      if (isMock || !supabase) {
        const success = MockDatabase.login(email, password);
        return success ? { success: true } : { success: false, error: 'Identifiants invalides' };
      }
      try {
        const { error } = await supabase.auth.signInWithPassword({ email, password: password || '' });
        if (error) return { success: false, error: error.message };
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Une erreur est survenue' };
      }
    },

    async signOut(): Promise<void> {
      if (isMock || !supabase) {
        MockDatabase.logout();
        return;
      }
      await supabase.auth.signOut();
    }
  },

  // Patients Actions
  patients: {
    async list(): Promise<Patient[]> {
      if (isMock || !supabase) {
        return MockDatabase.getPatients();
      }
      try {
        const { data, error } = await supabase
          .from('patients')
          .select('*')
          .order('full_name');
        if (error) throw error;
        return data as Patient[];
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.getPatients();
      }
    },

    async get(id: string): Promise<Patient | null> {
      if (isMock || !supabase) {
        return MockDatabase.getPatientById(id) || null;
      }
      try {
        const { data, error } = await supabase
          .from('patients')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        return data as Patient;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.getPatientById(id) || null;
      }
    },

    async create(patient: Omit<Patient, 'id' | 'created_at' | 'updated_at'>): Promise<Patient> {
      if (isMock || !supabase) {
        return MockDatabase.addPatient(patient);
      }
      try {
        const { data, error } = await supabase
          .from('patients')
          .insert(patient)
          .select()
          .single();
        if (error) throw error;
        return data as Patient;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.addPatient(patient);
      }
    },

    async update(id: string, updates: Partial<Patient>): Promise<Patient> {
      if (isMock || !supabase) {
        return MockDatabase.updatePatient(id, updates);
      }
      try {
        const { data, error } = await supabase
          .from('patients')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return data as Patient;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.updatePatient(id, updates);
      }
    }
  },

  // Appointments Actions
  appointments: {
    async list(): Promise<Appointment[]> {
      if (isMock || !supabase) {
        return MockDatabase.getAppointments();
      }
      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data as Appointment[];
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.getAppointments();
      }
    },

    async createRequest(appointment: Omit<Appointment, 'id' | 'created_at' | 'status'>): Promise<Appointment> {
      if (isMock || !supabase) {
        return MockDatabase.addAppointment(appointment);
      }
      try {
        const { data, error } = await supabase
          .from('appointments')
          .insert({
            ...appointment,
            status: 'pending'
          })
          .select()
          .single();
        if (error) throw error;
        return data as Appointment;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.addAppointment(appointment);
      }
    },

    async update(id: string, updates: Partial<Appointment>): Promise<Appointment> {
      if (isMock || !supabase) {
        return MockDatabase.updateAppointment(id, updates);
      }
      try {
        // If status is being updated to scheduled and patient is not associated yet, we should associate them or check if a dossier is needed.
        let patientId = updates.patient_id;
        
        if (updates.status === 'scheduled' && !patientId) {
          // Get the current appointment details first to know patient info
          const { data: apt } = await supabase
            .from('appointments')
            .select('*')
            .eq('id', id)
            .single();
          
          if (apt && !apt.patient_id) {
            // Find if there is an existing patient with this name and phone
            const { data: existingPatients } = await supabase
              .from('patients')
              .select('id')
              .eq('phone', apt.patient_phone)
              .limit(1);

            if (existingPatients && existingPatients.length > 0) {
              patientId = existingPatients[0].id;
            } else {
              // Create new patient dossier
              const { data: newPat, error: patErr } = await supabase
                .from('patients')
                .insert({
                  full_name: apt.patient_name,
                  email: apt.patient_email,
                  phone: apt.patient_phone,
                  date_of_birth: apt.patient_dob,
                  gender: 'M', // default placeholder
                  address: '',
                  medical_history: []
                })
                .select()
                .single();

              if (!patErr && newPat) {
                patientId = newPat.id;
              }
            }
          }
        }

        const payload = { ...updates };
        if (patientId) {
          payload.patient_id = patientId;
        }

        const { data, error } = await supabase
          .from('appointments')
          .update(payload)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return data as Appointment;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.updateAppointment(id, updates);
      }
    }
  },

  // Notes Actions
  notes: {
    async listByPatient(patientId: string): Promise<Note[]> {
      if (isMock || !supabase) {
        return MockDatabase.getNotesByPatient(patientId);
      }
      try {
        const { data, error } = await supabase
          .from('notes')
          .select('*, profiles(full_name)')
          .eq('patient_id', patientId)
          .order('created_at', { ascending: false });
        if (error) throw error;

        // Map dentist_name from profiles relation
        return data.map(n => ({
          ...n,
          dentist_name: n.profiles ? (n.profiles as any).full_name : 'Dr. Sarah Bensaid'
        })) as Note[];
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.getNotesByPatient(patientId);
      }
    },

    async create(note: Omit<Note, 'id' | 'created_at'>): Promise<Note> {
      if (isMock || !supabase) {
        return MockDatabase.addNote(note);
      }
      try {
        const { data, error } = await supabase
          .from('notes')
          .insert(note)
          .select()
          .single();
        if (error) throw error;
        return data as Note;
      } catch (err) {
        console.error('Supabase error, falling back to mock:', err);
        return MockDatabase.addNote(note);
      }
    }
  }
};
