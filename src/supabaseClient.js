import { createClient } from '@supabase/supabase-js';

//these values come from .env.local (see .env.example)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase URL or anon key is missing. ' +
      'Local: copy .env.example to .env.local, fill in your values, then restart `npm run dev`. ' +
      'Vercel: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings -> Environment Variables, then redeploy.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
