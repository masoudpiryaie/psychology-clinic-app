export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type ConsultationType = "whatsapp" | "google_meet" | "bale";
export type UserRole = "user" | "admin" | "doctor";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  preferred_locale: "fa" | "en";
};

export type Doctor = {
  id: string;
  name: string;
  slug: string;
  title: string;
  bio: string;
  specialties: string[];
  experience: string | null;
  avatar_url: string | null;
  consultation_fee_amount?: number | null;
  consultation_fee_currency?: string | null;
  consultation_duration_minutes?: number | null;
  show_pricing?: boolean | null;
};

export type PatientNote = {
  id: string;
  user_id: string;
  author_id: string | null;
  appointment_id: string | null;
  title: string;
  body: string;
  visible_to_patient: boolean;
  created_at: string;
  updated_at: string;
};

export type AppointmentPayment = {
  fee_amount: number | null;
  fee_currency: string | null;
  is_paid: boolean;
  paid_at: string | null;
};
