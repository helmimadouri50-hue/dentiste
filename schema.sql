-- SCHEMA SQL COMPLET POUR SUPABASE
-- À exécuter dans l'éditeur SQL de votre console Supabase.

-- Active l'extension UUID
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Dentistes et personnel)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  role text not null default 'dentist' check (role in ('dentist', 'staff')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Active la sécurité au niveau des lignes (RLS)
alter table public.profiles enable row-level security;

-- RLS Policies pour Profiles
create policy "Les profils sont visibles par tous les utilisateurs authentifiés"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "Les utilisateurs peuvent modifier leur propre profil"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. Patients Table (Fiches médicales)
create table public.patients (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  email text,
  phone text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('M', 'F', 'Other')),
  address text,
  medical_history text[] default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Active la sécurité au niveau des lignes (RLS)
alter table public.patients enable row-level security;

-- RLS Policies pour Patients
create policy "Le personnel authentifié peut tout gérer sur les patients"
  on public.patients for all
  using (auth.role() = 'authenticated');

-- 3. Appointments Table (Demandes et rendez-vous planifiés)
create table public.appointments (
  id uuid default gen_random_uuid() primary key,
  patient_id uuid references public.patients(id) on delete set null,
  patient_name text not null,
  patient_email text not null,
  patient_phone text not null,
  patient_dob date not null,
  preferred_date date not null,
  preferred_time_slot text not null check (preferred_time_slot in ('morning', 'afternoon')),
  scheduled_date timestamp with time zone, -- Date et heure réelles du rendez-vous
  status text not null default 'pending' check (status in ('pending', 'scheduled', 'completed', 'cancelled')),
  is_urgent boolean not null default false,
  reason text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Active la sécurité au niveau des lignes (RLS)
alter table public.appointments enable row-level security;

-- RLS Policies pour Appointments
create policy "Tout le monde peut soumettre une demande de rendez-vous"
  on public.appointments for insert
  with check (true);

create policy "Le personnel authentifié peut tout faire sur les rendez-vous"
  on public.appointments for all
  using (auth.role() = 'authenticated');

-- 4. Notes Table (Suivi médical / Actes pratiqués)
create table public.notes (
  id uuid default gen_random_uuid() primary key,
  patient_id uuid references public.patients(id) on delete cascade not null,
  dentist_id uuid references public.profiles(id) on delete set null not null,
  content text not null,
  treatment_type text not null, -- Consultation, Carie, Détartrage, Extraction, Couronne, etc.
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Active la sécurité au niveau des lignes (RLS)
alter table public.notes enable row-level security;

-- RLS Policies pour Notes
create policy "Les dentistes peuvent tout gérer sur les notes médicales"
  on public.notes for all
  using (auth.role() = 'authenticated');

-- 5. Trigger d'auto-création de profil après inscription sur Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Praticien'),
    new.email,
    'dentist'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
