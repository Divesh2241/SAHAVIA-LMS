import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase Integration Layer — B.S. Academy Intelligent Campus OS
 *
 * Automatically detects VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.
 * When absent, the platform runs seamlessly in local persisted DEMO MODE
 * using seeded relational data stored in browser localStorage.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export const INTEGRATION_STATUS = {
  database: isSupabaseConfigured ? 'Connected (Supabase PostgreSQL)' : 'Local Demo Store (Indexed Seed + localStorage)',
  whatsapp: 'Integration-Ready (Simulated in Demo Mode)',
  sms: 'Integration-Ready (Simulated in Demo Mode)',
  email: 'Integration-Ready (Simulated in Demo Mode)',
  payments: 'Razorpay / UPI Ready (Simulated Gateway)',
  biometric: 'ZKTeco / RFID Webhook Ready (Standby)',
  liveClass: 'Google Meet & Zoom Adapter Ready (Preview Flow)',
} as const;
