// Vercel sets this at build time; locally it falls back to the dev server.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = host ? `https://${host}` : 'http://localhost:3000';

// Friend mode needs Supabase; until then keep its setup-message page out of search.
export const FRIEND_MODE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
