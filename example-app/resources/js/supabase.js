import { createClient } from '@supabase/supabase-js';

let client;

export function getSupabase() {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) {
        throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env before using Supabase.');
    }

    client ??= createClient(url, key);

    return client;
}
