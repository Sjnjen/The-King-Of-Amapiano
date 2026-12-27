import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** null when Supabase is not configured: the site then runs in demo mode instead of failing. */
export const supabase = url && key ? createClient(url, key) : null;
export async function api<T = any>(path: string, init: RequestInit = {}) {
  if (!supabase) return { ok: false, status: 503, data: { error: 'Authentication is not configured. Add the Supabase environment variables in Render.' } as T };
  const { data } = await supabase.auth.getSession();
  const r = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), Authorization: `Bearer ${data.session?.access_token ?? ''}` } });
  return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as T };
}
