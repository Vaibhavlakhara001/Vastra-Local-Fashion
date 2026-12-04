// Safe runtime configuration — never hardcode secret API keys in client code.
// Optional keys may be provided via environment variables (.env) when deploying.
export const ENV_CONFIG = {
  hasSupabaseConfig: Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ),
  hasLivePaymentKey: Boolean(import.meta.env.VITE_RAZORPAY_PUBLIC_KEY),
  hasMapsEmbedKey: Boolean(import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY),
  mode: import.meta.env.MODE,
} as const;
