/* Shared Supabase client for Farajya.Store */
(() => {
  const SUPABASE_URL = "https://mwdlxbsxnediqnwzowkn.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_ynrJNUv_uMo5VW4noAWU2Q_BZl5Q1O8";
  if (!window.supabase) {
    console.error("Supabase JS did not load. Check your internet connection.");
    return;
  }
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage,
      storageKey: "farajya-store-auth"
    }
  });
})();
