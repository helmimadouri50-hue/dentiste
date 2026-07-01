import { Patient, Appointment, Note, Profile } from '../types';

// In-memory mock database that initializes from localStorage if available in browser
const IS_BROWSER = typeof window !== 'undefined';

const defaultPatients: Patient[] = [
  {
    id: 'pat-1',
    full_name: 'Jean Dupont',
    email: 'jean.dupont@email.com',
    phone: '06 12 34 56 78',
    date_of_birth: '1985-05-12',
    gender: 'M',
    address: '12 Rue de la Paix, Paris',
    medical_history: ['Hypertension', 'Allergie Pénicilline'],
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'pat-2',
    full_name: 'Sophie Martin',
    email: 'sophie.martin@email.com',
    phone: '07 98 76 54 32',
    date_of_birth: '1992-09-24',
    gender: 'F',
    address: '45 Avenue des Champs-Élysées, Paris',
    medical_history: ['Diabète Type 2'],
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'pat-3',
    full_name: 'Lucas Petit',
    email: 'lucas.petit@email.com',
    phone: '06 55 44 33 22',
    date_of_birth: '2010-03-15',
    gender: 'M',
    address: '8 Impasse des Lilas, Lyon',
    medical_history: [],
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'pat-4',
    full_name: 'Emma Bernard',
    email: 'emma.bernard@email.com',
    phone: '06 88 99 00 11',
    date_of_birth: '1978-11-02',
    gender: 'F',
    address: '23 Rue du Faubourg, Marseille',
    medical_history: ['Asthme'],
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const defaultAppointments: Appointment[] = [
  {
    id: 'apt-1',
    patient_id: 'pat-1',
    patient_name: 'Jean Dupont',
    patient_email: 'jean.dupont@email.com',
    patient_phone: '06 12 34 56 78',
    patient_dob: '1985-05-12',
    preferred_date: '2026-06-22',
    preferred_time_slot: 'morning',
    scheduled_date: '2026-06-22T09:30:00.000Z',
    status: 'scheduled',
    is_urgent: false,
    reason: 'Détartrage et contrôle annuel',
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apt-2',
    patient_name: 'Thomas Dubois',
    patient_email: 'thomas.dubois@email.com',
    patient_phone: '07 11 22 33 44',
    patient_dob: '1995-07-18',
    preferred_date: '2026-06-23',
    preferred_time_slot: 'afternoon',
    status: 'pending',
    is_urgent: true,
    reason: 'Douleur intense molaire inférieure droite, gonflement',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apt-3',
    patient_id: 'pat-2',
    patient_name: 'Sophie Martin',
    patient_email: 'sophie.martin@email.com',
    patient_phone: '07 98 76 54 32',
    patient_dob: '1992-09-24',
    preferred_date: '2026-06-24',
    preferred_time_slot: 'morning',
    scheduled_date: '2026-06-24T11:00:00.000Z',
    status: 'scheduled',
    is_urgent: false,
    reason: 'Pose de couronne provisoire',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apt-4',
    patient_name: 'Alice Moreau',
    patient_email: 'alice.moreau@email.com',
    patient_phone: '06 44 55 66 77',
    patient_dob: '1990-12-05',
    preferred_date: '2026-06-25',
    preferred_time_slot: 'morning',
    status: 'pending',
    is_urgent: false,
    reason: 'Consultation orthodontie',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apt-5',
    patient_name: 'Robert Leroy',
    patient_email: 'robert.leroy@email.com',
    patient_phone: '06 77 88 99 00',
    patient_dob: '1962-02-28',
    preferred_date: '2026-06-26',
    preferred_time_slot: 'afternoon',
    status: 'pending',
    is_urgent: false,
    reason: 'Saignement des gencives',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  }
];

const defaultNotes: Note[] = [
  {
    id: 'note-1',
    patient_id: 'pat-1',
    dentist_id: 'dentist-1',
    content: 'Détartrage complet effectué. Légère gingivite localisée sur le secteur 4. Prescription de bain de bouche. Prochain contrôle dans 1 an.',
    treatment_type: 'Détartrage',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    dentist_name: 'Dr. Sarah Bensaid',
  },
  {
    id: 'note-2',
    patient_id: 'pat-2',
    dentist_id: 'dentist-1',
    content: 'Préparation de la dent 36 pour couronne. Empreinte optique réalisée. Pose de couronne provisoire en résine.',
    treatment_type: 'Couronne',
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    dentist_name: 'Dr. Sarah Bensaid',
  },
  {
    id: 'note-3',
    patient_id: 'pat-2',
    dentist_id: 'dentist-1',
    content: 'Traitement de carie sur la dent 14 (occlusale). Composite stratifié réalisé sous digue. Occlusion OK.',
    treatment_type: 'Carie',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    dentist_name: 'Dr. Sarah Bensaid',
  }
];

const mockUser: Profile = {
  id: 'dentist-1',
  full_name: 'Dr. Sarah Bensaid',
  email: 'dentiste@cabinet.com',
  role: 'dentist',
  created_at: new Date('2025-01-01').toISOString(),
};

function getStorageItem<T>(key: string, defaultValue: T): T {
  if (!IS_BROWSER) return defaultValue;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultValue;
}

function setStorageItem<T>(key: string, value: T): void {
  if (!IS_BROWSER) return;
  localStorage.setItem(key, JSON.stringify(value));
}

export class MockDatabase {
  static getPatients(): Patient[] {
    return getStorageItem('mock_patients', defaultPatients);
  }

  static savePatients(patients: Patient[]): void {
    setStorageItem('mock_patients', patients);
  }

  static getAppointments(): Appointment[] {
    return getStorageItem('mock_appointments', defaultAppointments);
  }

  static saveAppointments(appointments: Appointment[]): void {
    setStorageItem('mock_appointments', appointments);
  }

  static getNotes(): Note[] {
    return getStorageItem('mock_notes', defaultNotes);
  }

  static saveNotes(notes: Note[]): void {
    setStorageItem('mock_notes', notes);
  }

  // Patients Actions
  static addPatient(patientData: Omit<Patient, 'id' | 'created_at' | 'updated_at'>): Patient {
    const patients = this.getPatients();
    const newPatient: Patient = {
      ...patientData,
      id: 'pat-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    patients.push(newPatient);
    this.savePatients(patients);
    return newPatient;
  }

  static getPatientById(id: string): Patient | undefined {
    return this.getPatients().find(p => p.id === id);
  }

  static updatePatient(id: string, updates: Partial<Patient>): Patient {
    const patients = this.getPatients();
    const index = patients.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Patient non trouvé');
    const updated = {
      ...patients[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    patients[index] = updated;
    this.savePatients(patients);
    return updated;
  }

  // Appointments Actions
  static addAppointment(appointmentData: Omit<Appointment, 'id' | 'created_at' | 'status'>): Appointment {
    const appointments = this.getAppointments();
    const newApp: Appointment = {
      ...appointmentData,
      id: 'apt-' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    appointments.push(newApp);
    this.saveAppointments(appointments);
    return newApp;
  }

  static updateAppointment(id: string, updates: Partial<Appointment>): Appointment {
    const appointments = this.getAppointments();
    const index = appointments.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Rendez-vous non trouvé');
    
    // If scheduling a pending request and patient_id is not set, we might create a new patient dossier
    let updatedApp = {
      ...appointments[index],
      ...updates,
    };

    if (updates.status === 'scheduled' && !updatedApp.patient_id) {
      // Auto-create a patient dossier if they are scheduled and don't have a dossier yet
      const newPat = this.addPatient({
        full_name: updatedApp.patient_name,
        email: updatedApp.patient_email,
        phone: updatedApp.patient_phone,
        date_of_birth: updatedApp.patient_dob,
        gender: 'M', // default placeholder, can edit later
        address: '',
        medical_history: [],
      });
      updatedApp.patient_id = newPat.id;
    }

    appointments[index] = updatedApp;
    this.saveAppointments(appointments);
    return updatedApp;
  }

  // Notes Actions
  static addNote(noteData: Omit<Note, 'id' | 'created_at'>): Note {
    const notes = this.getNotes();
    const newNote: Note = {
      ...noteData,
      id: 'note-' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      dentist_name: mockUser.full_name,
    };
    notes.push(newNote);
    this.saveNotes(notes);
    return newNote;
  }

  static getNotesByPatient(patientId: string): Note[] {
    return this.getNotes()
      .filter(n => n.patient_id === patientId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // Auth Actions
  static getLoggedInUser(): Profile | null {
    if (!IS_BROWSER) return null;
    const isLoggedIn = localStorage.getItem('is_logged_in') === 'true';
    return isLoggedIn ? mockUser : null;
  }

  static login(email: string, password?: string): boolean {
    if (email === mockUser.email) {
      if (IS_BROWSER) localStorage.setItem('is_logged_in', 'true');
      return true;
    }
    return false;
  }

  static logout(): void {
    if (IS_BROWSER) localStorage.removeItem('is_logged_in');
  }
}
